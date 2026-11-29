'use client';

import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { Tag, type TagTone } from '@/components/ui/ChipAndTag';
import { MOTION_PRESETS } from '@/lib/motion';

interface FilterSlider5StepProps {
  id: string;
  questionLabel: string;
  value: 1 | 2 | 3 | 4 | 5;
  onChange: (next: 1 | 2 | 3 | 4 | 5) => void;
  leftLabel: string;
  rightLabel: string;
  statusLabel: string;
  statusTone: TagTone;
}

const STEPS: Array<1 | 2 | 3 | 4 | 5> = [1, 2, 3, 4, 5];

export function FilterSlider5Step({
  id,
  questionLabel,
  value,
  onChange,
  leftLabel,
  rightLabel,
  statusLabel,
  statusTone,
}: FilterSlider5StepProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const pickStepFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(0.999, Math.max(0, (clientX - rect.left) / rect.width));
    const idx = Math.floor(ratio * 5) + 1;
    const next = Math.min(5, Math.max(1, idx)) as 1 | 2 | 3 | 4 | 5;
    if (next !== value) onChange(next);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="t-label-control text-[var(--text-primary)]">{questionLabel}</span>
        <Tag tone={statusTone}>{statusLabel}</Tag>
      </div>

      <div
        ref={trackRef}
        role="slider"
        aria-label={questionLabel}
        aria-valuemin={1}
        aria-valuemax={5}
        aria-valuenow={value}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' && value < 5) onChange((value + 1) as 1 | 2 | 3 | 4 | 5);
          if (e.key === 'ArrowLeft' && value > 1) onChange((value - 1) as 1 | 2 | 3 | 4 | 5);
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          pickStepFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons !== 1 && e.pointerType === 'mouse') return;
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            pickStepFromClientX(e.clientX);
          }
        }}
        className="no-ios-callout relative grid h-[48px] w-full touch-none grid-cols-5 items-center rounded-full bg-[var(--slider-track)] p-[4px]"
      >
        {STEPS.map((step) => {
          const active = value === step;
          return (
            <button
              key={step}
              type="button"
              onClick={() => onChange(step)}
              className="relative z-10 flex h-[40px] items-center justify-center rounded-full focus:outline-none"
            >
              {active && (
                <motion.span
                  layoutId={`slider-thumb-${id}`}
                  transition={MOTION_PRESETS.springTactile}
                  style={{ boxShadow: '0 2px 6px rgba(24,23,22,0.20)' }}
                  className="absolute inset-x-auto h-[40px] w-[40px] rounded-full bg-[#FFFFFF]"
                />
              )}
              <motion.span
                animate={{ scale: active ? 1.06 : 1 }}
                transition={MOTION_PRESETS.springTactile}
                className={`t-label-control relative z-10 transition-colors duration-150 ${
                  active ? 'text-[#181716]' : 'text-[var(--slider-num-inactive)]'
                }`}
              >
                {step}
              </motion.span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between px-1">
        <span className="t-caption text-[var(--text-secondary)]">{leftLabel}</span>
        <span className="t-caption text-[var(--text-secondary)]">{rightLabel}</span>
      </div>
    </div>
  );
}
