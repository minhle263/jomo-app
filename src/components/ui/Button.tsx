'use client';

import React from 'react';
import { motion } from 'motion/react';
import { MOTION_PRESETS } from '@/lib/motion';

export type ButtonHierarchy =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'auth_google'
  | 'auth_apple'
  | 'icon_circle';

interface ButtonProps {
  hierarchy?: ButtonHierarchy;
  disabled?: boolean;
  fullWidth?: boolean;
  glass?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
  type?: 'button' | 'submit';
}

export function Button({
  hierarchy = 'primary',
  disabled = false,
  fullWidth = false,
  glass = false,
  onClick,
  children,
  className = '',
  ariaLabel,
  type = 'button',
}: ButtonProps) {
  if (hierarchy === 'icon_circle') {
    return (
      <motion.button
        type={type}
        aria-label={ariaLabel}
        disabled={disabled}
        whileTap={disabled ? undefined : { scale: 0.94 }}
        transition={MOTION_PRESETS.springTactile}
        onClick={onClick}
        style={
          glass
            ? {
                background: 'var(--glass-badge-dark-bg)',
                backdropFilter: 'var(--blur-glass)',
                color: '#FFFFFF',
              }
            : undefined
        }
        className={`inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full transition-colors ${
          glass
            ? 'border border-white/15'
            : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-card)] hover:bg-[var(--bg-surface-muted)]'
        } disabled:opacity-45 ${className}`}
      >
        {children}
      </motion.button>
    );
  }

  if (hierarchy === 'ghost') {
    return (
      <motion.button
        type={type}
        aria-label={ariaLabel}
        disabled={disabled}
        whileTap={disabled ? undefined : { scale: 0.98 }}
        transition={MOTION_PRESETS.springTactile}
        onClick={onClick}
        className={`t-label-control inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] active:text-[var(--text-primary)] disabled:text-[var(--text-disabled)] ${
          fullWidth ? 'w-full' : ''
        } ${className}`}
      >
        {children}
      </motion.button>
    );
  }

  if (hierarchy === 'secondary') {
    return (
      <motion.button
        type={type}
        aria-label={ariaLabel}
        disabled={disabled}
        whileTap={disabled ? undefined : { scale: 0.98 }}
        transition={MOTION_PRESETS.springTactile}
        onClick={onClick}
        className={`t-label-cta inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] px-5 text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] disabled:border-[var(--border-subtle)] disabled:text-[var(--text-disabled)] ${
          fullWidth ? 'w-full' : ''
        } ${className}`}
      >
        {children}
      </motion.button>
    );
  }

  if (hierarchy === 'auth_google') {
    return (
      <motion.button
        type={type}
        aria-label={ariaLabel}
        whileTap={{ scale: 0.98 }}
        transition={MOTION_PRESETS.springTactile}
        onClick={onClick}
        style={{ background: 'var(--grad-primary-cta)', boxShadow: 'var(--shadow-cta)' }}
        className={`t-label-cta inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full px-5 text-[#FFFFFF] ${
          fullWidth ? 'w-full' : ''
        } ${className}`}
      >
        {children}
      </motion.button>
    );
  }

  if (hierarchy === 'auth_apple') {
    return (
      <motion.button
        type={type}
        aria-label={ariaLabel}
        whileTap={{ scale: 0.98 }}
        transition={MOTION_PRESETS.springTactile}
        onClick={onClick}
        className={`t-label-cta inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full border border-[var(--border-control)] bg-[#FFFFFF] px-5 text-[var(--text-primary)] hover:bg-[#FAF9F6] ${
          fullWidth ? 'w-full' : ''
        } ${className}`}
      >
        {children}
      </motion.button>
    );
  }

  // primary
  return (
    <motion.button
      type={type}
      aria-label={ariaLabel}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={MOTION_PRESETS.springTactile}
      onClick={onClick}
      style={
        disabled
          ? { background: 'var(--action-surface-disabled)' }
          : { background: 'var(--grad-primary-cta)', boxShadow: 'var(--shadow-cta)' }
      }
      className={`t-label-cta inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-6 ${
        disabled ? 'cursor-not-allowed text-[var(--text-disabled)]' : 'text-[var(--text-on-dark)]'
      } ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {children}
    </motion.button>
  );
}
