import React from 'react';

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-slate-50/50 p-4 sm:p-6 lg:p-8 animate-fade-in">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
          <div className="space-y-2">
            <div className="h-7 w-48 bg-slate-200 rounded-lg animate-pulse" />
            <div className="h-4 w-72 bg-slate-200 rounded-md animate-pulse" />
          </div>
          <div className="flex gap-2">
            <div className="h-9 w-28 bg-slate-200 rounded-lg animate-pulse" />
            <div className="h-9 w-32 bg-slate-200 rounded-lg animate-pulse" />
          </div>
        </div>

        {/* Tab Buttons Skeleton */}
        <div className="flex gap-2 border-b border-neutral-200 pb-2">
          <div className="h-9 w-36 bg-slate-200 rounded-lg animate-pulse" />
          <div className="h-9 w-44 bg-slate-200 rounded-lg animate-pulse" />
          <div className="h-9 w-36 bg-slate-200 rounded-lg animate-pulse" />
        </div>

        {/* Metric Cards Skeleton */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-3">
              <div className="h-3 w-20 bg-slate-200 rounded animate-pulse" />
              <div className="h-8 w-16 bg-slate-200 rounded-lg animate-pulse" />
              <div className="h-3 w-28 bg-slate-200 rounded animate-pulse" />
            </div>
          ))}
        </div>

        {/* Table Skeleton */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
          <div className="h-10 bg-slate-100 rounded-xl animate-pulse" />
          {[1, 2, 3].map((row) => (
            <div key={row} className="h-14 bg-slate-50 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}

