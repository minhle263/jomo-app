import React from 'react';
import { IconGift, IconLock } from '@/components/ui/Icons';
import type { GoalPhase } from '@/data/jomo-data';

interface ProgressDotRowProps {
  phase: GoalPhase;
  maxDots?: number;
}

export function ProgressDotRow({ phase, maxDots = 4 }: ProgressDotRowProps) {
  const isCompleted = phase.status === 'completed';
  const isLocked = phase.status === 'locked';

  // Map steps cleanly into 4 dots (or maxDots)
  const steps = phase.steps;
  const firstPendingIdx = steps.findIndex((s) => !s.done);

  return (
    <div className="flex items-center gap-2">
      <span className="t-caption w-[54px] shrink-0 whitespace-nowrap text-[var(--text-secondary)]">
        Chặng {phase.index}
      </span>

      <div className="grid flex-1 grid-cols-4 gap-2">
        {Array.from({ length: maxDots }).map((_, dotIdx) => {
          if (isCompleted) {
            return (
              <span
                key={dotIdx}
                className="h-[16px] w-full rounded-full bg-[var(--status-positive-text)] transition-colors duration-200"
              />
            );
          }

          if (isLocked) {
            return (
              <span
                key={dotIdx}
                className="h-[16px] w-full rounded-full border border-dashed border-[var(--border-control)] bg-[var(--bg-canvas)]"
              />
            );
          }

          const step = steps[dotIdx];
          const isDone = Boolean(step?.done);
          const isCurrent = dotIdx === (firstPendingIdx === -1 ? -1 : Math.min(firstPendingIdx, maxDots - 1));

          if (isDone) {
            return (
              <span
                key={dotIdx}
                className="h-[16px] w-full rounded-full bg-[var(--action-primary-solid)] transition-colors duration-200"
              />
            );
          }

          if (isCurrent) {
            return (
              <span
                key={dotIdx}
                className="h-[16px] w-full rounded-full border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] transition-colors duration-200"
              />
            );
          }

          return (
            <span
              key={dotIdx}
              className="h-[16px] w-full rounded-full border border-[var(--border-control)]/60 bg-[var(--bg-surface)]"
            />
          );
        })}
      </div>

      {isCompleted ? (
        <span
          aria-label="Hành trang đã mở khóa"
          className="flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full bg-[var(--status-positive-text)] text-white"
        >
          <IconGift size={12} />
        </span>
      ) : isLocked ? (
        <span
          aria-label="Hành trang đang khóa"
          className="flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]"
        >
          <IconLock size={12} />
        </span>
      ) : (
        <span
          aria-label="Hành trang sắp mở khóa"
          className="flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full border border-dashed border-[var(--status-positive-text)] bg-[var(--status-positive-bg)] text-[var(--status-positive-text)]"
        >
          <IconGift size={12} />
        </span>
      )}
    </div>
  );
}
