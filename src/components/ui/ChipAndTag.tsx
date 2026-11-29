'use client';

import React from 'react';
import { motion } from 'motion/react';
import { MOTION_PRESETS } from '@/lib/motion';

export type TagTone = 'neutral' | 'positive' | 'calm72h' | 'warmSlot';

const TAG_STYLES: Record<TagTone, string> = {
  neutral: 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-transparent',
  positive: 'bg-[var(--status-positive-bg)] text-[var(--status-positive-text)] border-[var(--status-positive-border)]',
  calm72h: 'bg-[var(--status-calm-bg)] text-[var(--status-calm-text)] border-[var(--status-calm-border)]',
  warmSlot: 'bg-[var(--status-warn-bg)] text-[var(--status-warn-text)] border-[var(--status-warn-border)]',
};

export function Tag({
  tone = 'neutral',
  children,
  className = '',
}: {
  tone?: TagTone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`t-caption inline-flex items-center gap-1 rounded-full border px-2.5 py-1 transition-colors duration-200 ${TAG_STYLES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

interface ChipProps {
  selected?: boolean;
  dashed?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}

export function Chip({
  selected = false,
  dashed = false,
  disabled = false,
  fullWidth = false,
  onClick,
  children,
  className = '',
}: ChipProps) {
  return (
    <motion.button
      type="button"
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={MOTION_PRESETS.springTactile}
      onClick={onClick}
      className={`t-label-control inline-flex min-h-[44px] items-center justify-center rounded-full px-4 py-2 transition-colors ${
        selected
          ? 'border border-[var(--border-strong)] bg-[var(--action-primary-solid)] text-[var(--text-on-dark)]'
          : dashed
            ? 'border border-dashed border-[var(--border-control)] bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]'
            : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-control)]'
      } ${fullWidth ? 'w-full' : ''} disabled:opacity-45 ${className}`}
    >
      {children}
    </motion.button>
  );
}
