'use client';

import React from 'react';
import { motion } from 'motion/react';
import { IconHome, IconList, IconPlus } from '@/components/ui/Icons';
import { MOTION_PRESETS } from '@/lib/motion';

interface BottomNavV2Props {
  activeTab: 'Home' | 'Plan';
  onSelectHome: () => void;
  onSelectPlan: () => void;
  onNewFilter: () => void;
}

export function BottomNavV2({
  activeTab,
  onSelectHome,
  onSelectPlan,
  onNewFilter,
}: BottomNavV2Props) {
  return (
    <div className="pointer-events-none sticky bottom-0 z-30 mt-auto flex w-full items-center justify-between gap-3 px-5 pb-[calc(14px+env(safe-area-inset-bottom))] pt-3">
      <div
        style={{
          background: 'var(--glass-floating-nav-bg)',
          backdropFilter: 'var(--blur-glass)',
          boxShadow: 'var(--shadow-floating)',
        }}
        className="pointer-events-auto relative grid h-[56px] flex-1 grid-cols-2 items-center rounded-full border border-[var(--border-subtle)] p-[5px]"
      >
        {(['Home', 'Plan'] as const).map((tab) => {
          const isActive = activeTab === tab;
          const label = tab === 'Home' ? 'Trang chủ' : 'Kế hoạch';
          return (
            <button
              key={tab}
              type="button"
              onClick={tab === 'Home' ? onSelectHome : onSelectPlan}
              className="relative z-10 flex h-full items-center justify-center gap-1.5 rounded-full px-3 focus:outline-none"
            >
              {isActive && (
                <motion.span
                  layoutId="nav-active-pill"
                  transition={MOTION_PRESETS.springTactile}
                  className="absolute inset-0 rounded-full bg-[var(--action-primary-solid)]"
                />
              )}
              <span
                className={`relative z-10 flex items-center gap-1.5 transition-colors duration-150 ${
                  isActive ? 'text-[var(--text-on-dark)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {tab === 'Home' ? <IconHome size={16} /> : <IconList size={16} />}
                <span className="t-label-control whitespace-nowrap">{label}</span>
              </span>
            </button>
          );
        })}
      </div>

      <motion.button
        type="button"
        aria-label="Lọc ý định mới"
        whileTap={{ scale: 0.92 }}
        transition={MOTION_PRESETS.springTactile}
        onClick={onNewFilter}
        style={{
          background: 'var(--grad-primary-cta)',
          boxShadow: 'var(--shadow-cta)',
        }}
        className="pointer-events-auto flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-full text-[var(--text-on-dark)] focus:outline-none"
      >
        <IconPlus size={22} />
      </motion.button>
    </div>
  );
}
