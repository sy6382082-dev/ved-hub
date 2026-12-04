'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Package,
  RefreshCw,
  Search,
  Send,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';

interface ShipmentRecord {
  id: string;
  orderId: string;
  shiprocketOrderId: string | null;
  shipmentId: string | null;
  awbCode: string | null;
  courierId: number | null;
  courierName: string | null;
  trackingUrl: string | null;
  shipmentStatus: string;
  rawStatus: string | null;
  pickupStatus: string;
  pickupScheduledDate: string | null;
  pickupTokenNumber: string | null;
  labelUrl: string | null;
  manifestUrl: string | null;
  syncStatus: string;
  estimatedDeliveryDate: string | null;
  lastError: string | null;
  trackingEvents: string | null;
  syncedAt: string | null;
  lastTrackedAt: string | null;
}

interface ShippingOrderRow {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  grandTotal: number;
  customerEmail: string;
  itemsCount: number;
  createdAt: string;
  shippingAddress?: {
    fullName: string;
    phone: string;
    city: string;
    state: string;
    pincode: string;
  } | null;
  shipment: ShipmentRecord | null;
}

interface FailedLogRow {
  id: string;
  orderId: string | null;
  orderNumber: string | null;
  action: string;
  endpoint: string;
  method: string;
  statusCode: number | null;
  attempt: number;
  errorMessage: string | null;
  createdAt: string;
}

interface CourierOption {
  courier_company_id: number;
  courier_name: string;
  rate: number;
  etd: string;
  estimated_delivery_days?: string;
  cod: number;
  rating?: number;
  is_surface?: boolean;
}

interface Props {
  onShowToast: (type: 'success' | 'error', message: string) => void;
  onRefreshOrders?: () => void;
}

const SYNC_BADGES: Record<string, string> = {
  SYNCED: 'bg-emerald-100 text-emerald-800',
  PENDING: 'bg-amber-100 text-amber-800',
  FAILED: 'bg-red-100 text-red-800',
  CANCELLED: 'bg-slate-200 text-slate-700',
};

export default function AdminShippingSection({ onShowToast, onRefreshOrders }: Props) {
  const [configured, setConfigured] = useState<boolean>(true);
  const [orders, setOrders] = useState<ShippingOrderRow[]>([]);
  const [failedLogs, setFailedLogs] = useState<FailedLogRow[]>([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    syncedCount: 0,
    failedCount: 0,
    awbAssignedCount: 0,
    inTransitCount: 0,
    deliveredCount: 0,
    failedApiLogCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [subView, setSubView] = useState<'shipments' | 'logs'>('shipments');

  // Courier selection modal state
  const [courierModalOrder, setCourierModalOrder] = useState<ShippingOrderRow | null>(null);
  const [courierLoading, setCourierLoading] = useState(false);
  const [courierOptions, setCourierOptions] = useState<CourierOption[]>([]);
  const [recommendedCourierId, setRecommendedCourierId] = useState<number | null>(null);

  // Tracking detail modal state
  const [trackingModalOrder, setTrackingModalOrder] = useState<ShippingOrderRow | null>(null);

  const fetchShipments = useCallback(async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (filter !== 'all') q.set('filter', filter);
      if (search.trim()) q.set('search', search.trim());
      const res = await fetch(`/api/admin/shiprocket/shipments?${q.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setConfigured(Boolean(data.configured));
        setOrders(data.orders || []);
        setFailedLogs(data.failedLogs || []);
        if (data.stats) setStats(data.stats);
      }
    } catch (err) {
      console.error('Failed to fetch shipments', err);
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    fetchShipments();
  }, [fetchShipments]);

  const runAction = async (
    orderId: string,
    action:
      | 'sync'
      | 'assign_awb'
      | 'schedule_pickup'
      | 'generate_label'
      | 'generate_manifest'
      | 'track'
      | 'cancel',
    extra?: Record<string, unknown>
  ) => {
    const key = `${orderId}:${action}`;
    setBusyKey(key);
    try {
      const res = await fetch(`/api/admin/shiprocket/orders/${orderId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...extra }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Failed to execute ${action}`);
      }

      onShowToast('success', `Shiprocket "${action.replace('_', ' ')}" completed.`);
      await fetchShipments();
      if (onRefreshOrders) onRefreshOrders();
      return data;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Operation failed';
      onShowToast('error', msg);
      await fetchShipments();
      return null;
    } finally {
      setBusyKey(null);
    }
  };

  const openCourierSelector = async (order: ShippingOrderRow) => {
    setCourierModalOrder(order);
    setCourierLoading(true);
    setCourierOptions([]);
    setRecommendedCourierId(null);

    try {
      const res = await fetch('/api/admin/shiprocket/serviceability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to fetch couriers');
      }
      setCourierOptions(data.couriers || []);
      setRecommendedCourierId(data.recommendedCourierId ?? null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load couriers';
      onShowToast('error', msg);
    } finally {
      setCourierLoading(false);
    }
  };

  const handleAssignCourier = async (orderId: string, courierId?: number) => {
    const res = await runAction(orderId, 'assign_awb', courierId ? { courierId } : undefined);
    if (res) {
      setCourierModalOrder(null);
    }
  };

  const parseScans = (raw: string | null | undefined) => {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  return (
    <div className="space-y-6">
      {!configured && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Shiprocket Credentials Not Configured</p>
            <p className="mt-0.5 text-amber-800">
              Add <code className="font-mono bg-amber-100 px-1 rounded">SHIPROCKET_EMAIL</code> and{' '}
              <code className="font-mono bg-amber-100 px-1 rounded">SHIPROCKET_PASSWORD</code> to your
              environment variables to enable live order sync, AWB generation, labels, manifests, and tracking.
            </p>
          </div>
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Synced Orders</div>
          <div className="text-2xl font-black text-slate-900 mt-1">{stats.syncedCount}</div>
          <div className="text-[10px] text-slate-500 mt-1">Of {stats.totalOrders} total</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600">AWB Assigned</div>
          <div className="text-2xl font-black text-blue-700 mt-1">{stats.awbAssignedCount}</div>
          <div className="text-[10px] text-slate-500 mt-1">Ready for pickup</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">In Transit</div>
          <div className="text-2xl font-black text-indigo-700 mt-1">{stats.inTransitCount}</div>
          <div className="text-[10px] text-slate-500 mt-1">Active dispatches</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Delivered</div>
          <div className="text-2xl font-black text-emerald-700 mt-1">{stats.deliveredCount}</div>
          <div className="text-[10px] text-slate-500 mt-1">Completed deliveries</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-red-600">Failed Syncs</div>
          <div className="text-2xl font-black text-red-700 mt-1">{stats.failedCount}</div>
          <div className="text-[10px] text-slate-500 mt-1">Need admin retry</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-600">Failed API Calls</div>
          <div className="text-2xl font-black text-amber-700 mt-1">{stats.failedApiLogCount}</div>
          <div className="text-[10px] text-slate-500 mt-1">Logged errors</div>
        </div>
      </div>

      {/* Sub-navigation: Shipments vs Failed API Logs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubView('shipments')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
              subView === 'shipments'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Shipments Queue ({orders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubView('logs')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
              subView === 'logs'
                ? 'bg-red-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Failed API Requests ({failedLogs.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={fetchShipments}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {subView === 'shipments' ? (
        <>
          {/* Filters */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search Order #, AWB, Shiprocket ID, PIN code, or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-900 outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'unsynced', label: 'Pending / Unsynced' },
                  { key: 'ready_for_awb', label: 'Needs AWB' },
                  { key: 'in_transit', label: 'In Transit' },
                  { key: 'delivered', label: 'Delivered' },
                  { key: 'failed', label: 'Sync Failed' },
                  { key: 'rto_cancelled', label: 'RTO / Cancelled' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilter(tab.key)}
                    className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap ${
                      filter === tab.key
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Shipments Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-4">Order</th>
                    <th className="py-3 px-4">Destination</th>
                    <th className="py-3 px-4">Shiprocket IDs</th>
                    <th className="py-3 px-4">Courier &amp; AWB</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Documents</th>
                    <th className="py-3 px-4 text-right">Shipping Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2" />
                        Loading shipments…
                      </td>
                    </tr>
                  ) : orders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        No orders match this shipping filter.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => {
                      const sh = order.shipment;
                      const isCancelled = order.status === 'cancelled' || sh?.shipmentStatus === 'CANCELLED';
                      const canCancelShipment =
                        Boolean(sh?.shiprocketOrderId || sh?.awbCode) &&
                        !isCancelled &&
                        sh?.shipmentStatus !== 'DELIVERED' &&
                        sh?.shipmentStatus !== 'RTO_DELIVERED';

                      return (
                        <tr key={order.id} className="hover:bg-slate-50/60">
                          <td className="py-3.5 px-4 align-top">
                            <div className="font-black font-mono text-slate-900">
                              #{order.orderNumber}
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              {formatPrice(order.grandTotal)} • {order.paymentMethod === 'COD' ? 'COD' : 'Prepaid'} ({order.paymentStatus})
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {order.itemsCount} item(s) • {new Date(order.createdAt).toLocaleDateString('en-IN')}
                            </div>
                          </td>

                          <td className="py-3.5 px-4 align-top">
                            {order.shippingAddress ? (
                              <div className="text-[11px] text-slate-700">
                                <div className="font-semibold">{order.shippingAddress.fullName}</div>
                                <div>
                                  {order.shippingAddress.city}, {order.shippingAddress.state}
                                </div>
                                <div className="font-mono font-bold text-slate-900">
                                  PIN: {order.shippingAddress.pincode}
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-400">No address</span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 align-top font-mono text-[11px]">
                            {sh?.shiprocketOrderId ? (
                              <div className="space-y-0.5">
                                <div>SR Order: <strong>{sh.shiprocketOrderId}</strong></div>
                                <div>Shipment: <strong>{sh.shipmentId}</strong></div>
                              </div>
                            ) : (
                              <span className="text-slate-400 italic">Not synced</span>
                            )}
                            {sh?.lastError && (
                              <div className="text-[10px] font-sans text-red-600 mt-1 max-w-[200px] line-clamp-2" title={sh.lastError}>
                                {sh.lastError}
                              </div>
                            )}
                          </td>

                          <td className="py-3.5 px-4 align-top text-[11px]">
                            {sh?.awbCode ? (
                              <div className="space-y-0.5">
                                <div className="font-bold text-slate-900">{sh.courierName || 'Courier Assigned'}</div>
                                <div className="font-mono text-blue-700 font-semibold">{sh.awbCode}</div>
                                {sh.pickupScheduledDate && (
                                  <div className="text-[10px] text-emerald-700">
                                    Pickup: {sh.pickupScheduledDate}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="text-slate-400 italic">No AWB yet</span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 align-top space-y-1">
                            <div>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                  SYNC_BADGES[sh?.syncStatus || 'PENDING'] || 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                Sync: {sh?.syncStatus || 'PENDING'}
                              </span>
                            </div>
                            <div className="text-[10px] font-semibold text-slate-700">
                              {sh?.shipmentStatus || 'ORDER_CONFIRMED'}
                            </div>
                            {sh?.rawStatus && (
                              <div className="text-[10px] text-slate-400">{sh.rawStatus}</div>
                            )}
                          </td>

                          <td className="py-3.5 px-4 align-top space-y-1.5">
                            {sh?.labelUrl ? (
                              <a
                                href={sh.labelUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold hover:bg-emerald-100"
                              >
                                <Download className="w-3 h-3" /> Label PDF
                              </a>
                            ) : sh?.awbCode ? (
                              <button
                                type="button"
                                disabled={busyKey === `${order.id}:generate_label`}
                                onClick={() => runAction(order.id, 'generate_label')}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold hover:bg-slate-200"
                              >
                                <FileText className="w-3 h-3" /> Gen Label
                              </button>
                            ) : null}

                            {sh?.manifestUrl ? (
                              <a
                                href={sh.manifestUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold hover:bg-blue-100 ml-1"
                              >
                                <Download className="w-3 h-3" /> Manifest
                              </a>
                            ) : sh?.awbCode ? (
                              <button
                                type="button"
                                disabled={busyKey === `${order.id}:generate_manifest`}
                                onClick={() => runAction(order.id, 'generate_manifest')}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold hover:bg-slate-200 ml-1"
                              >
                                <FileText className="w-3 h-3" /> Gen Manifest
                              </button>
                            ) : null}
                          </td>

                          <td className="py-3.5 px-4 align-top text-right">
                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              {(!sh?.shiprocketOrderId || sh.syncStatus === 'FAILED') && !isCancelled && (
                                <button
                                  type="button"
                                  disabled={busyKey === `${order.id}:sync`}
                                  onClick={() => runAction(order.id, 'sync', { forceRetry: true })}
                                  className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-bold hover:bg-black inline-flex items-center gap-1"
                                >
                                  {busyKey === `${order.id}:sync` ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Send className="w-3 h-3" />
                                  )}
                                  <span>{sh?.syncStatus === 'FAILED' ? 'Retry Sync' : 'Create Shipment'}</span>
                                </button>
                              )}

                              {sh?.shiprocketOrderId && !sh.awbCode && !isCancelled && (
                                <button
                                  type="button"
                                  disabled={busyKey === `${order.id}:assign_awb`}
                                  onClick={() => openCourierSelector(order)}
                                  className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[10px] font-bold hover:bg-blue-700 inline-flex items-center gap-1"
                                >
                                  <Truck className="w-3 h-3" />
                                  <span>Select Courier &amp; AWB</span>
                                </button>
                              )}

                              {sh?.awbCode && sh.pickupStatus !== 'SCHEDULED' && sh.pickupStatus !== 'PICKED_UP' && !isCancelled && (
                                <button
                                  type="button"
                                  disabled={busyKey === `${order.id}:schedule_pickup`}
                                  onClick={() => runAction(order.id, 'schedule_pickup')}
                                  className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[10px] font-bold hover:bg-indigo-700 inline-flex items-center gap-1"
                                >
                                  <Calendar className="w-3 h-3" />
                                  <span>Schedule Pickup</span>
                                </button>
                              )}

                              {(sh?.awbCode || sh?.shipmentId) && (
                                <button
                                  type="button"
                                  disabled={busyKey === `${order.id}:track`}
                                  onClick={async () => {
                                    const res = await runAction(order.id, 'track');
                                    if (res?.shipment) {
                                      setTrackingModalOrder({ ...order, shipment: res.shipment });
                                    } else {
                                      setTrackingModalOrder(order);
                                    }
                                  }}
                                  className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 text-[10px] font-bold hover:bg-slate-50 inline-flex items-center gap-1"
                                >
                                  <Package className="w-3 h-3" />
                                  <span>Track</span>
                                </button>
                              )}

                              {canCancelShipment && (
                                <button
                                  type="button"
                                  disabled={busyKey === `${order.id}:cancel`}
                                  onClick={() => {
                                    if (confirm(`Cancel Shiprocket shipment for #${order.orderNumber}?`)) {
                                      runAction(order.id, 'cancel');
                                    }
                                  }}
                                  className="px-2.5 py-1 rounded-lg border border-red-200 bg-red-50 text-red-700 text-[10px] font-bold hover:bg-red-100 inline-flex items-center gap-1"
                                >
                                  <XCircle className="w-3 h-3" />
                                  <span>Cancel</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* Failed API Logs View */
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Failed Shiprocket API Requests
              </h3>
              <p className="text-[11px] text-slate-500">
                Server-side audit log of failed Shiprocket requests for diagnostics and retries.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Action &amp; Endpoint</th>
                  <th className="py-3 px-4">HTTP</th>
                  <th className="py-3 px-4">Error Message</th>
                  <th className="py-3 px-4 text-right">Retry</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {failedLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
                      No failed Shiprocket API requests recorded.
                    </td>
                  </tr>
                ) : (
                  failedLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 text-[11px] font-mono text-slate-500 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {log.orderNumber ? `#${log.orderNumber}` : 'Global'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-800">{log.action}</div>
                        <div className="font-mono text-[10px] text-slate-400">
                          {log.method} {log.endpoint}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-red-600 font-bold">
                        {log.statusCode ?? 'ERR'} (try {log.attempt})
                      </td>
                      <td className="py-3 px-4 text-[11px] text-red-700 max-w-md">
                        {log.errorMessage || 'Unknown error'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {log.orderId && log.action === 'CREATE_ORDER' && (
                          <button
                            type="button"
                            onClick={() => runAction(log.orderId!, 'sync', { forceRetry: true })}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-bold hover:bg-black"
                          >
                            Retry Sync
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Courier Selection & AWB Modal */}
      {courierModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Select Courier &amp; Generate AWB — #{courierModalOrder.orderNumber}
                </h3>
                <p className="text-xs text-slate-500">
                  Destination PIN: {courierModalOrder.shippingAddress?.pincode} •{' '}
                  {courierModalOrder.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Prepaid'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCourierModalOrder(null)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {courierLoading ? (
              <div className="py-10 text-center text-xs text-slate-500">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2" />
                Checking live Shiprocket courier serviceability and rates…
              </div>
            ) : courierOptions.length === 0 ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-xs text-slate-500">
                  No specific courier list returned. You can still let Shiprocket auto-assign the best available courier.
                </p>
                <button
                  type="button"
                  onClick={() => handleAssignCourier(courierModalOrder.id)}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
                >
                  Auto-Assign Courier &amp; Generate AWB
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">
                    {courierOptions.length} serviceable courier(s) found
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAssignCourier(courierModalOrder.id)}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-[11px] font-bold hover:bg-black"
                  >
                    Auto-Assign Best Courier
                  </button>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-2xl">
                  {courierOptions.map((c) => {
                    const isRecommended = c.courier_company_id === recommendedCourierId;
                    return (
                      <div
                        key={c.courier_company_id}
                        className="p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-slate-900">
                              {c.courier_name}
                            </span>
                            {isRecommended && (
                              <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold uppercase">
                                Recommended
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            ETA: <strong>{c.etd}</strong> • Rating: {c.rating ?? 'N/A'} •{' '}
                            {c.is_surface ? 'Surface' : 'Air'}
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-sm text-slate-900">
                            ₹{Number(c.rate).toFixed(2)}
                          </span>
                          <button
                            type="button"
                            disabled={busyKey === `${courierModalOrder.id}:assign_awb`}
                            onClick={() =>
                              handleAssignCourier(courierModalOrder.id, c.courier_company_id)
                            }
                            className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-[11px] font-bold hover:bg-blue-700"
                          >
                            Select &amp; Assign AWB
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Live Tracking Inspection Modal */}
      {trackingModalOrder && trackingModalOrder.shipment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Shipment Tracking — #{trackingModalOrder.orderNumber}
                </h3>
                <p className="text-xs text-slate-500">
                  AWB: {trackingModalOrder.shipment.awbCode || 'N/A'} •{' '}
                  {trackingModalOrder.shipment.courierName || 'Courier'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTrackingModalOrder(null)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl">
              <div>
                <span className="text-slate-400 block">Normalized Stage</span>
                <strong className="text-slate-900">{trackingModalOrder.shipment.shipmentStatus}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Courier Status</span>
                <strong className="text-slate-900">
                  {trackingModalOrder.shipment.rawStatus || 'Pending'}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block">Estimated Delivery</span>
                <strong className="text-slate-900">
                  {trackingModalOrder.shipment.estimatedDeliveryDate || 'Awaiting courier ETA'}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block">Tracking Link</span>
                {trackingModalOrder.shipment.trackingUrl ? (
                  <a
                    href={trackingModalOrder.shipment.trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 font-semibold inline-flex items-center gap-1 hover:underline"
                  >
                    Open Shiprocket <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="text-slate-400">N/A</span>
                )}
              </div>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-2">
              {parseScans(trackingModalOrder.shipment.trackingEvents).length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">
                  No courier scan checkpoints recorded yet.
                </p>
              ) : (
                parseScans(trackingModalOrder.shipment.trackingEvents).map(
                  (scan: { date?: string; activity?: string; status?: string; location?: string }, idx: number) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl border border-slate-100 bg-slate-50/70 flex justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-800">
                          {scan.activity || scan.status || 'Checkpoint'}
                        </div>
                        {scan.location && (
                          <div className="text-[11px] text-slate-500">{scan.location}</div>
                        )}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 shrink-0">
                        {scan.date || ''}
                      </div>
                    </div>
                  )
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
