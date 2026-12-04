'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Loader2,
  MapPin,
  Package,
  RefreshCw,
  RotateCcw,
  Truck,
  XCircle,
} from 'lucide-react';

interface MilestoneItem {
  key: string;
  label: string;
  description: string;
  completed: boolean;
  current: boolean;
}

interface TrackingScan {
  date?: string;
  status?: string;
  activity?: string;
  location?: string;
}

interface TrackingResponse {
  orderId: string;
  orderNumber: string;
  orderStatus: string;
  canonicalStatus: string;
  statusLabel: string;
  isRto: boolean;
  isCancelled: boolean;
  milestones: MilestoneItem[];
  shipment: {
    awbCode: string | null;
    courierName: string | null;
    trackingUrl: string | null;
    pickupStatus: string;
    pickupScheduledDate: string | null;
    estimatedDeliveryDate: string | null;
    rawStatus: string | null;
    lastTrackedAt: string | null;
    scans: TrackingScan[];
  } | null;
}

export default function ShipmentTrackingCard({
  orderId,
  compact = false,
}: {
  orderId: string;
  compact?: boolean;
}) {
  const [tracking, setTracking] = useState<TrackingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadTracking = useCallback(
    async (refresh = false) => {
      if (refresh) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await fetch(
          `/api/account/orders/${orderId}/tracking${refresh ? '?refresh=1' : ''}`
        );
        if (res.ok) {
          const data = (await res.json()) as TrackingResponse;
          setTracking(data);
        }
      } catch {
        // Non-fatal
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [orderId]
  );

  useEffect(() => {
    loadTracking(false);
  }, [loadTracking]);

  if (loading) {
    return (
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Loading live shipment tracking…</span>
      </div>
    );
  }

  if (!tracking) return null;

  const { shipment, milestones, isCancelled, isRto, statusLabel } = tracking;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Truck className="w-4 h-4 text-[#0047BA] dark:text-blue-400" />
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
              Live Shipment Tracking
            </h3>
            <p className="text-[11px] text-slate-500">
              Current Stage:{' '}
              <strong className="text-slate-900 dark:text-white">{statusLabel}</strong>
              {shipment?.estimatedDeliveryDate && !isCancelled && (
                <span className="ml-2">
                  • ETA:{' '}
                  <strong className="text-emerald-700 dark:text-emerald-400">
                    {shipment.estimatedDeliveryDate}
                  </strong>
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {shipment?.trackingUrl && (
            <a
              href={shipment.trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1"
            >
              <span>Courier Page</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <button
            type="button"
            onClick={() => loadTracking(true)}
            disabled={refreshing}
            className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Updating…' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* AWB & Courier Metadata */}
      {shipment && (shipment.awbCode || shipment.courierName || shipment.pickupScheduledDate) && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px] bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl">
          <div>
            <span className="text-slate-400 block">Courier Partner</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {shipment.courierName || 'Assigning courier'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">AWB Tracking Number</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">
              {shipment.awbCode || 'Pending AWB'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">Pickup Status</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {shipment.pickupScheduledDate
                ? `${shipment.pickupStatus} (${shipment.pickupScheduledDate})`
                : shipment.pickupStatus}
            </span>
          </div>
        </div>
      )}

      {/* Special RTO / Cancelled Alert */}
      {isCancelled && (
        <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 flex items-center gap-2 text-xs text-red-700 dark:text-red-300 font-medium">
          <XCircle className="w-4 h-4 shrink-0" />
          <span>This order / shipment has been cancelled.</span>
        </div>
      )}

      {isRto && (
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300 font-medium">
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>Return to Origin (RTO): {statusLabel}</span>
        </div>
      )}

      {/* 8-Step Milestone Stepper */}
      {!isCancelled && !isRto && (
        <div
          className={`grid gap-2 ${
            compact ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-8'
          }`}
        >
          {milestones.map((m) => (
            <div
              key={m.key}
              className={`p-2.5 rounded-xl border text-[11px] transition-colors ${
                m.current
                  ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200'
                  : m.completed
                    ? 'border-emerald-200 bg-emerald-50/60 dark:bg-emerald-950/30 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold">
                {m.completed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Circle className="w-3.5 h-3.5 shrink-0 text-slate-300 dark:text-slate-700" />
                )}
                <span className="truncate">{m.label}</span>
              </div>
              {!compact && (
                <p className="text-[10px] opacity-80 mt-1 line-clamp-2">{m.description}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Scan History */}
      {shipment && shipment.scans && shipment.scans.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5" />
            <span>Courier Scan Timeline ({shipment.scans.length})</span>
          </div>
          <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
            {shipment.scans.map((scan, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 text-[11px] p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50"
              >
                <div className="space-y-0.5">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">
                    {scan.activity || scan.status || 'Update'}
                  </div>
                  {scan.location && (
                    <div className="text-slate-500 flex items-center gap-1 text-[10px]">
                      <MapPin className="w-3 h-3" />
                      <span>{scan.location}</span>
                    </div>
                  )}
                </div>
                {scan.date && (
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">
                    {scan.date}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
