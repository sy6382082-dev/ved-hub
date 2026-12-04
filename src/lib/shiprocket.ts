import { prisma } from '@/lib/db';
import { ADDRESS } from '@/lib/constants';

const DEFAULT_BASE_URL = 'https://apiv2.shiprocket.in/v1/external';
const TOKEN_TTL_MS = 9.5 * 24 * 60 * 60 * 1000; // Refresh proactively before 10-day (240h) expiry
const REQUEST_TIMEOUT_MS = 15_000;
const MAX_RETRIES = 2;

export class ShiprocketApiError extends Error {
  statusCode: number;
  endpoint: string;
  details: unknown;

  constructor(message: string, statusCode = 500, endpoint = '', details: unknown = null) {
    super(message);
    this.name = 'ShiprocketApiError';
    this.statusCode = statusCode;
    this.endpoint = endpoint;
    this.details = details;
  }
}

// In-memory auth cache & deduplicated login promise
let memoryToken: { token: string; email: string; expiresAt: number } | null = null;
let inflightAuthPromise: Promise<string> | null = null;
let cachedPickupInfo: { pickupLocation: string; pickupPostcode: string; fetchedAt: number } | null = null;

export function getShiprocketBaseUrl(): string {
  return (process.env.SHIPROCKET_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
}

export function isShiprocketConfigured(): boolean {
  return Boolean(process.env.SHIPROCKET_EMAIL?.trim() && process.env.SHIPROCKET_PASSWORD?.trim());
}

export function clearShiprocketTokenCache(): void {
  memoryToken = null;
  inflightAuthPromise = null;
}

function maskEmail(email: string): string {
  const [user, domain] = email.split('@');
  if (!domain) return '***';
  return `${user.slice(0, 2)}***@${domain}`;
}

function truncateJson(value: unknown, maxLen = 4000): string | null {
  if (value === undefined || value === null) return null;
  try {
    const str = typeof value === 'string' ? value : JSON.stringify(value);
    return str.length > maxLen ? `${str.slice(0, maxLen)}…[truncated]` : str;
  } catch {
    return null;
  }
}

async function logShiprocketApiCall(entry: {
  orderId?: string | null;
  action: string;
  endpoint: string;
  method: string;
  statusCode?: number | null;
  success: boolean;
  attempt: number;
  requestPayload?: unknown;
  responsePayload?: unknown;
  errorMessage?: string | null;
}): Promise<void> {
  try {
    await prisma.shiprocketApiLog.create({
      data: {
        orderId: entry.orderId ?? null,
        action: entry.action,
        endpoint: entry.endpoint,
        method: entry.method,
        statusCode: entry.statusCode ?? null,
        success: entry.success,
        attempt: entry.attempt,
        requestPayload: truncateJson(entry.requestPayload),
        responsePayload: truncateJson(entry.responsePayload),
        errorMessage: entry.errorMessage ? entry.errorMessage.slice(0, 1000) : null,
      },
    });
  } catch (err) {
    console.error('[ShiprocketApiLog] Failed to persist log entry:', err);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractShiprocketErrorMessage(data: unknown, fallback: string): string {
  if (!data || typeof data !== 'object') return fallback;
  const obj = data as Record<string, unknown>;
  if (typeof obj.message === 'string' && obj.message.trim()) {
    // Shiprocket sometimes nests validation errors under obj.errors
    if (obj.errors && typeof obj.errors === 'object') {
      const errDetails = Object.entries(obj.errors as Record<string, unknown>)
        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`)
        .join('; ');
      return errDetails ? `${obj.message} (${errDetails})` : obj.message;
    }
    return obj.message;
  }
  if (typeof obj.error === 'string' && obj.error.trim()) return obj.error;
  return fallback;
}

/**
 * Authenticates with Shiprocket `/v1/external/auth/login` and caches token
 * in both memory and PostgreSQL/SQLite so serverless invocations reuse tokens safely.
 */
export async function authenticateShiprocket(forceRefresh = false): Promise<string> {
  const email = process.env.SHIPROCKET_EMAIL?.trim();
  const password = process.env.SHIPROCKET_PASSWORD?.trim();

  if (!email || !password) {
    throw new ShiprocketApiError(
      'Shiprocket credentials are not configured (SHIPROCKET_EMAIL / SHIPROCKET_PASSWORD missing).',
      503,
      '/auth/login'
    );
  }

  const now = Date.now();

  if (!forceRefresh && memoryToken && memoryToken.email === email && memoryToken.expiresAt > now) {
    return memoryToken.token;
  }

  if (!forceRefresh) {
    try {
      const dbToken = await prisma.shiprocketAuthToken.findUnique({
        where: { id: 'default' },
      });
      if (dbToken && dbToken.email === email && dbToken.expiresAt.getTime() > now) {
        memoryToken = {
          token: dbToken.token,
          email: dbToken.email,
          expiresAt: dbToken.expiresAt.getTime(),
        };
        return dbToken.token;
      }
    } catch {
      // Non-fatal if auth token table is unavailable in isolated unit tests
    }
  }

  if (inflightAuthPromise && !forceRefresh) {
    return inflightAuthPromise;
  }

  inflightAuthPromise = (async () => {
    const endpoint = '/auth/login';
    const url = `${getShiprocketBaseUrl()}${endpoint}`;

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ email, password }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      const rawText = await res.text();
      let parsed: Record<string, unknown> = {};
      try {
        parsed = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
      } catch {
        parsed = { raw: rawText };
      }

      if (!res.ok || typeof parsed.token !== 'string' || !parsed.token) {
        const msg = extractShiprocketErrorMessage(
          parsed,
          `Shiprocket authentication failed with HTTP ${res.status}`
        );
        await logShiprocketApiCall({
          action: 'AUTH_LOGIN',
          endpoint,
          method: 'POST',
          statusCode: res.status,
          success: false,
          attempt: 1,
          requestPayload: { email: maskEmail(email) },
          responsePayload: parsed,
          errorMessage: msg,
        });
        throw new ShiprocketApiError(msg, res.status, endpoint, parsed);
      }

      const token = parsed.token;
      const expiresAtMs = Date.now() + TOKEN_TTL_MS;
      memoryToken = { token, email, expiresAt: expiresAtMs };

      try {
        await prisma.shiprocketAuthToken.upsert({
          where: { id: 'default' },
          create: {
            id: 'default',
            email,
            token,
            expiresAt: new Date(expiresAtMs),
          },
          update: {
            email,
            token,
            expiresAt: new Date(expiresAtMs),
          },
        });
      } catch {
        // Non-fatal
      }

      await logShiprocketApiCall({
        action: 'AUTH_LOGIN',
        endpoint,
        method: 'POST',
        statusCode: res.status,
        success: true,
        attempt: 1,
        requestPayload: { email: maskEmail(email) },
        responsePayload: { authenticated: true, company_id: parsed.company_id ?? null },
      });

      return token;
    } finally {
      inflightAuthPromise = null;
    }
  })();

  return inflightAuthPromise;
}

/**
 * Core authenticated HTTP client for Shiprocket REST APIs.
 * Automatically handles token refresh on 401 and exponential-backoff retries on 429/5xx/network errors.
 */
export async function shiprocketRequest<T>(opts: {
  action: string;
  endpoint: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  orderId?: string | null;
}): Promise<T> {
  const method = opts.method || 'GET';
  const queryParams = new URLSearchParams();
  if (opts.query) {
    for (const [key, val] of Object.entries(opts.query)) {
      if (val !== undefined && val !== null && val !== '') {
        queryParams.set(key, String(val));
      }
    }
  }
  const qs = queryParams.toString();
  const fullEndpoint = qs ? `${opts.endpoint}?${qs}` : opts.endpoint;
  const url = `${getShiprocketBaseUrl()}${fullEndpoint}`;

  let token = await authenticateShiprocket(false);
  let refreshedOn401 = false;

  for (let attempt = 1; attempt <= MAX_RETRIES + 1; attempt++) {
    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: opts.body !== undefined && method !== 'GET' ? JSON.stringify(opts.body) : undefined,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      const rawText = await res.text();
      let data: unknown = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = { raw: rawText };
      }

      // Token expired or invalidated on Shiprocket side -> refresh once and retry immediately
      if (res.status === 401 && !refreshedOn401) {
        refreshedOn401 = true;
        clearShiprocketTokenCache();
        token = await authenticateShiprocket(true);
        continue;
      }

      const isRetryableStatus = res.status === 429 || res.status >= 500;
      if (!res.ok) {
        const msg = extractShiprocketErrorMessage(
          data,
          `Shiprocket ${opts.action} failed (HTTP ${res.status})`
        );

        if (isRetryableStatus && attempt <= MAX_RETRIES) {
          await logShiprocketApiCall({
            orderId: opts.orderId,
            action: opts.action,
            endpoint: fullEndpoint,
            method,
            statusCode: res.status,
            success: false,
            attempt,
            requestPayload: opts.body ?? opts.query,
            responsePayload: data,
            errorMessage: `${msg} (retrying)`,
          });
          await sleep(400 * attempt);
          continue;
        }

        await logShiprocketApiCall({
          orderId: opts.orderId,
          action: opts.action,
          endpoint: fullEndpoint,
          method,
          statusCode: res.status,
          success: false,
          attempt,
          requestPayload: opts.body ?? opts.query,
          responsePayload: data,
          errorMessage: msg,
        });
        throw new ShiprocketApiError(msg, res.status, fullEndpoint, data);
      }

      await logShiprocketApiCall({
        orderId: opts.orderId,
        action: opts.action,
        endpoint: fullEndpoint,
        method,
        statusCode: res.status,
        success: true,
        attempt,
        requestPayload: opts.body ?? opts.query,
        responsePayload: data,
      });

      return data as T;
    } catch (err) {
      if (err instanceof ShiprocketApiError) {
        throw err;
      }
      const message = err instanceof Error ? err.message : 'Network error communicating with Shiprocket';
      if (attempt <= MAX_RETRIES) {
        await sleep(400 * attempt);
        continue;
      }
      await logShiprocketApiCall({
        orderId: opts.orderId,
        action: opts.action,
        endpoint: fullEndpoint,
        method,
        statusCode: null,
        success: false,
        attempt,
        requestPayload: opts.body ?? opts.query,
        errorMessage: message,
      });
      throw new ShiprocketApiError(message, 502, fullEndpoint, null);
    }
  }

  throw new ShiprocketApiError('Shiprocket request failed after retries', 502, fullEndpoint);
}

// ─── Typed Shiprocket API Payloads & Responses ───────────────────────────────

export interface ShiprocketPickupLocation {
  id: number;
  pickup_location: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  address_2?: string;
  city: string;
  state: string;
  country: string;
  pin_code: string;
  status: number;
  is_primary_location?: number;
}

export async function getPickupLocations(orderId?: string): Promise<ShiprocketPickupLocation[]> {
  const res = await shiprocketRequest<{
    data?: { shipping_address?: ShiprocketPickupLocation[] };
  }>({
    action: 'GET_PICKUP_LOCATIONS',
    endpoint: '/settings/company/pickup',
    method: 'GET',
    orderId,
  });

  return res.data?.shipping_address ?? [];
}

/**
 * Resolves the store's Shiprocket pickup_location nickname and origin pincode.
 * Falls back to querying Shiprocket's registered company pickup locations when env vars are unset.
 */
export async function resolvePickupConfig(orderId?: string): Promise<{
  pickupLocation: string;
  pickupPostcode: string;
}> {
  const envLocation = process.env.SHIPROCKET_PICKUP_LOCATION?.trim();
  const envPincode = process.env.SHIPROCKET_PICKUP_PINCODE?.trim();

  if (envLocation && envPincode) {
    return { pickupLocation: envLocation, pickupPostcode: envPincode };
  }

  if (cachedPickupInfo && Date.now() - cachedPickupInfo.fetchedAt < 30 * 60 * 1000) {
    return {
      pickupLocation: envLocation || cachedPickupInfo.pickupLocation,
      pickupPostcode: envPincode || cachedPickupInfo.pickupPostcode,
    };
  }

  // Extract default warehouse pincode from constants ADDRESS (400051) as ultimate fallback
  const addressPincodeMatch = ADDRESS.match(/\b(\d{6})\b/);
  const fallbackPincode = envPincode || addressPincodeMatch?.[1] || '400051';

  if (isShiprocketConfigured()) {
    try {
      const locations = await getPickupLocations(orderId);
      const active =
        locations.find((l) => l.is_primary_location === 1) ||
        locations.find((l) => l.status === 1) ||
        locations[0];

      if (active) {
        cachedPickupInfo = {
          pickupLocation: active.pickup_location,
          pickupPostcode: String(active.pin_code || fallbackPincode),
          fetchedAt: Date.now(),
        };
        return {
          pickupLocation: envLocation || cachedPickupInfo.pickupLocation,
          pickupPostcode: envPincode || cachedPickupInfo.pickupPostcode,
        };
      }
    } catch {
      // Fallback below
    }
  }

  return {
    pickupLocation: envLocation || 'Primary',
    pickupPostcode: fallbackPincode,
  };
}

export interface CourierOption {
  courier_company_id: number;
  courier_name: string;
  rate: number;
  freight_charge?: number;
  cod_charges?: number;
  cod: number;
  etd: string;
  estimated_delivery_days?: string;
  rating?: number;
  is_surface?: boolean;
  zone?: string;
  realtime_tracking?: string;
  suppress_date?: string;
}

export interface ServiceabilityResult {
  serviceable: boolean;
  pickupPostcode: string;
  deliveryPostcode: string;
  recommendedCourierId: number | null;
  couriers: CourierOption[];
  fastestCourier: CourierOption | null;
  cheapestCourier: CourierOption | null;
}

export async function checkServiceability(params: {
  pickupPostcode?: string;
  deliveryPostcode: string;
  weight?: number;
  cod?: boolean;
  declaredValue?: number;
  orderId?: string;
}): Promise<ServiceabilityResult> {
  const pickupCfg = await resolvePickupConfig(params.orderId);
  const pickupPostcode = params.pickupPostcode || pickupCfg.pickupPostcode;

  const data = await shiprocketRequest<{
    status?: number;
    data?: {
      available_courier_companies?: CourierOption[];
      recommended_courier_company_id?: number;
      shiprocket_recommended_courier_id?: number;
    };
  }>({
    action: 'SERVICEABILITY',
    endpoint: '/courier/serviceability/',
    method: 'GET',
    orderId: params.orderId,
    query: {
      pickup_postcode: pickupPostcode,
      delivery_postcode: params.deliveryPostcode,
      weight: params.weight ?? 0.5,
      cod: params.cod ? 1 : 0,
      ...(params.declaredValue ? { declared_value: params.declaredValue } : {}),
    },
  });

  const couriers = data.data?.available_courier_companies ?? [];
  const sortedByPrice = [...couriers].sort((a, b) => a.rate - b.rate);
  const sortedByEta = [...couriers].sort((a, b) => {
    const da = parseInt(String(a.estimated_delivery_days || '99'), 10) || 99;
    const db = parseInt(String(b.estimated_delivery_days || '99'), 10) || 99;
    return da - db;
  });

  const recommendedId =
    data.data?.recommended_courier_company_id ??
    data.data?.shiprocket_recommended_courier_id ??
    sortedByPrice[0]?.courier_company_id ??
    null;

  return {
    serviceable: couriers.length > 0,
    pickupPostcode,
    deliveryPostcode: params.deliveryPostcode,
    recommendedCourierId: recommendedId,
    couriers: sortedByPrice,
    cheapestCourier: sortedByPrice[0] ?? null,
    fastestCourier: sortedByEta[0] ?? null,
  };
}

export interface CreateAdhocOrderInput {
  order_id: string;
  order_date: string;
  pickup_location: string;
  channel_id?: string | number;
  comment?: string;
  billing_customer_name: string;
  billing_last_name: string;
  billing_address: string;
  billing_address_2?: string;
  billing_city: string;
  billing_pincode: string;
  billing_state: string;
  billing_country: string;
  billing_email: string;
  billing_phone: string;
  shipping_is_billing: boolean;
  order_items: Array<{
    name: string;
    sku: string;
    units: number;
    selling_price: number;
    discount?: number;
    tax?: number;
    hsn?: number;
  }>;
  payment_method: 'Prepaid' | 'COD';
  shipping_charges?: number;
  sub_total: number;
  length: number;
  breadth: number;
  height: number;
  weight: number;
}

export interface CreateAdhocOrderResponse {
  order_id: number;
  shipment_id: number;
  status: string;
  status_code: number;
  onboarding_completed_now?: number;
  awb_code?: string | null;
  courier_company_id?: number | null;
  courier_name?: string | null;
}

export async function createAdhocOrder(
  payload: CreateAdhocOrderInput,
  internalOrderId?: string
): Promise<CreateAdhocOrderResponse> {
  const res = await shiprocketRequest<CreateAdhocOrderResponse>({
    action: 'CREATE_ORDER',
    endpoint: '/orders/create/adhoc',
    method: 'POST',
    body: payload,
    orderId: internalOrderId,
  });

  if (!res.order_id || !res.shipment_id) {
    throw new ShiprocketApiError(
      'Shiprocket returned an incomplete order response without order_id or shipment_id.',
      502,
      '/orders/create/adhoc',
      res
    );
  }

  return res;
}

export interface AssignAwbResponse {
  awb_assign_status: number;
  response?: {
    data?: {
      courier_company_id?: number;
      awb_code?: string;
      cod?: number;
      order_id?: number;
      shipment_id?: number;
      courier_name?: string;
      assigned_date_time?: string;
      routing_code?: string;
      message?: string;
    };
  };
  message?: string;
}

export async function assignAwb(
  shipmentId: string | number,
  courierId?: number,
  internalOrderId?: string
): Promise<AssignAwbResponse> {
  const body: Record<string, unknown> = {
    shipment_id: Number(shipmentId),
  };
  if (courierId) {
    body.courier_id = Number(courierId);
  }

  const res = await shiprocketRequest<AssignAwbResponse>({
    action: 'ASSIGN_AWB',
    endpoint: '/courier/assign/awb',
    method: 'POST',
    body,
    orderId: internalOrderId,
  });

  if (res.awb_assign_status !== 1 || !res.response?.data?.awb_code) {
    throw new ShiprocketApiError(
      res.response?.data?.message || res.message || 'Shiprocket could not assign AWB for this shipment.',
      422,
      '/courier/assign/awb',
      res
    );
  }

  return res;
}

export interface GeneratePickupResponse {
  pickup_status?: number;
  response?: {
    pickup_scheduled_date?: string;
    pickup_token_number?: string;
    status?: number;
    data?: string;
  };
  message?: string;
}

export async function generatePickup(
  shipmentIds: Array<string | number>,
  pickupDate?: string,
  internalOrderId?: string
): Promise<GeneratePickupResponse> {
  const body: Record<string, unknown> = {
    shipment_id: shipmentIds.map((id) => Number(id)),
  };
  if (pickupDate) {
    body.pickup_date = pickupDate;
  }

  return shiprocketRequest<GeneratePickupResponse>({
    action: 'GENERATE_PICKUP',
    endpoint: '/courier/generate/pickup',
    method: 'POST',
    body,
    orderId: internalOrderId,
  });
}

export interface GenerateLabelResponse {
  label_created?: number;
  label_url?: string;
  response?: string;
  not_created?: unknown[];
}

export async function generateLabel(
  shipmentIds: Array<string | number>,
  internalOrderId?: string
): Promise<GenerateLabelResponse> {
  const res = await shiprocketRequest<GenerateLabelResponse>({
    action: 'GENERATE_LABEL',
    endpoint: '/courier/generate/label',
    method: 'POST',
    body: {
      shipment_id: shipmentIds.map((id) => Number(id)),
    },
    orderId: internalOrderId,
  });

  if (!res.label_url) {
    throw new ShiprocketApiError(
      res.response || 'Shiprocket did not return a shipping label URL.',
      422,
      '/courier/generate/label',
      res
    );
  }

  return res;
}

export interface GenerateManifestResponse {
  status?: number;
  manifest_url?: string;
  message?: string;
}

export async function generateManifest(
  shipmentIds: Array<string | number>,
  shiprocketOrderIds?: Array<string | number>,
  internalOrderId?: string
): Promise<GenerateManifestResponse> {
  const res = await shiprocketRequest<GenerateManifestResponse>({
    action: 'GENERATE_MANIFEST',
    endpoint: '/manifests/generate',
    method: 'POST',
    body: {
      shipment_id: shipmentIds.map((id) => Number(id)),
    },
    orderId: internalOrderId,
  });

  if (res.manifest_url) {
    return res;
  }

  // Fallback to print endpoint using Shiprocket order IDs if generate didn't return URL directly
  if (shiprocketOrderIds && shiprocketOrderIds.length > 0) {
    return printManifest(shiprocketOrderIds, internalOrderId);
  }

  return res;
}

export async function printManifest(
  shiprocketOrderIds: Array<string | number>,
  internalOrderId?: string
): Promise<GenerateManifestResponse> {
  return shiprocketRequest<GenerateManifestResponse>({
    action: 'PRINT_MANIFEST',
    endpoint: '/manifests/print',
    method: 'POST',
    body: {
      order_ids: shiprocketOrderIds.map((id) => Number(id)),
    },
    orderId: internalOrderId,
  });
}

export interface ShiprocketTrackScan {
  date: string;
  status: string;
  activity: string;
  location: string;
  'sr-status'?: string;
  'sr-status-label'?: string;
}

export interface ShiprocketTrackingResponse {
  tracking_data?: {
    track_status?: number;
    shipment_status?: number | string;
    shipment_track?: Array<{
      id?: number;
      awb_code?: string;
      courier_company_id?: number;
      shipment_id?: number;
      order_id?: number;
      pickup_date?: string | null;
      delivered_date?: string | null;
      weight?: string;
      current_status?: string;
      courier_name?: string;
      edd?: string;
      destination?: string;
    }>;
    shipment_track_activities?: ShiprocketTrackScan[];
    track_url?: string;
    etd?: string;
    error?: string;
  };
}

export async function trackShipment(params: {
  awbCode?: string | null;
  shipmentId?: string | null;
  orderId?: string;
}): Promise<ShiprocketTrackingResponse> {
  if (params.awbCode) {
    return shiprocketRequest<ShiprocketTrackingResponse>({
      action: 'TRACK_SHIPMENT',
      endpoint: `/courier/track/awb/${encodeURIComponent(params.awbCode)}`,
      method: 'GET',
      orderId: params.orderId,
    });
  }
  if (params.shipmentId) {
    return shiprocketRequest<ShiprocketTrackingResponse>({
      action: 'TRACK_SHIPMENT',
      endpoint: `/courier/track/shipment/${encodeURIComponent(params.shipmentId)}`,
      method: 'GET',
      orderId: params.orderId,
    });
  }

  throw new ShiprocketApiError('Either AWB code or Shipment ID is required for tracking.', 400);
}

export async function cancelShiprocketShipment(params: {
  awbCode?: string | null;
  shiprocketOrderId?: string | null;
  internalOrderId?: string;
}): Promise<unknown> {
  if (params.awbCode) {
    return shiprocketRequest({
      action: 'CANCEL_SHIPMENT',
      endpoint: '/orders/cancel/shipment/awbs',
      method: 'POST',
      body: { awbs: [params.awbCode] },
      orderId: params.internalOrderId,
    });
  }
  if (params.shiprocketOrderId) {
    return shiprocketRequest({
      action: 'CANCEL_ORDER',
      endpoint: '/orders/cancel',
      method: 'POST',
      body: { ids: [Number(params.shiprocketOrderId)] },
      orderId: params.internalOrderId,
    });
  }

  throw new ShiprocketApiError('No Shiprocket order ID or AWB code found to cancel.', 400);
}
