'use client';

import React from 'react';
import { Sparkles, Printer, Gem, Hand, Package, Flame, Award, Tag } from 'lucide-react';

export interface CategoryTab {
  id: string;
  name: string;
  icon: React.ReactNode;
}

interface FlipkartCategoryStripProps {
  activeTab: string;
  onSelectTab: (tabId: string) => void;
}

export const FLIPKART_TABS: CategoryTab[] = [
  { id: 'all', name: 'For You', icon: <Sparkles className="w-4 h-4 text-amber-500" /> },
  { id: 'printer-ink', name: 'Printer Ink', icon: <Printer className="w-4 h-4 text-blue-600" /> },
  { id: 'bracelets', name: 'Bracelets', icon: <Gem className="w-4 h-4 text-purple-600" /> },
  { id: 'hand-accessories', name: 'Hand Accessories', icon: <Hand className="w-4 h-4 text-emerald-600" /> },
  { id: 'bundles', name: '4-Pack Bundles', icon: <Package className="w-4 h-4 text-indigo-600" /> },
  { id: 'deals', name: 'Top Deals', icon: <Flame className="w-4 h-4 text-rose-500" /> },
  { id: 'bestsellers', name: 'Best Sellers', icon: <Award className="w-4 h-4 text-amber-600" /> },
  { id: 'budget', name: 'Under ₹499', icon: <Tag className="w-4 h-4 text-teal-600" /> },
];

export function FlipkartCategoryStrip({ activeTab, onSelectTab }: FlipkartCategoryStripProps) {
  return (
    <div className="bg-white border-b border-slate-200 relative md:sticky md:top-16 z-30 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-none py-2 text-xs font-semibold">
          {FLIPKART_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`relative px-3 sm:px-4 py-2 flex items-center gap-1.5 whitespace-nowrap rounded-lg transition-all duration-200 active:scale-95 shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#2874f0] font-bold bg-blue-50/60'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {tab.icon}
                <span>{tab.name}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#2874f0] rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

