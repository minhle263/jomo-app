'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ensureGoalPhases, getAllGoalSteps } from '@/data/jomo-data';
import { MOTION_PRESETS } from '@/lib/motion';
import { useJomoStore } from '@/store/useJomoStore';
import { Button } from '@/components/ui/Button';
import { IconCheck, IconGift } from '@/components/ui/Icons';

export function GoalCompleteFlow() {
  const goals = useJomoStore((s) => s.goals);
  const goalCompleteId = useJomoStore((s) => s.goalCompleteId);
  const activeGoalId = useJomoStore((s) => s.activeGoalId);
  const navigate = useJomoStore((s) => s.navigate);
  const openRewardDetail = useJomoStore((s) => s.openRewardDetail);

  const rawGoal =
    goals.find((g) => g.id === (goalCompleteId || activeGoalId)) ||
    goals.find((g) => g.status === 'completed') ||
    goals[0];

  const safeGoal = rawGoal ? ensureGoalPhases(rawGoal) : null;
  const totalSteps = safeGoal ? getAllGoalSteps(safeGoal).length : 12;

  return (
    <div className="relative flex min-h-[100dvh] flex-col justify-end overflow-y-auto bg-[var(--bg-canvas)]">
      {/* Upper 62% full-bleed illustration frame so width fits 390px cleanly and subjects sit at 19%–50% */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[62%] min-h-[420px] max-h-[540px] overflow-hidden">
        <img
          src="/assets/goal-complete-hero.webp"
          alt="Hoàn thành trọn vẹn mục tiêu"
          className="h-full w-full object-cover object-[50%_88%]"
        />
        <div
          style={{ background: 'var(--grad-hero-fade-top)' }}
          className="absolute inset-x-0 top-0 h-[68px]"
        />
        <div
          style={{ background: 'var(--grad-hero-fade-bottom)' }}
          className="absolute inset-x-0 bottom-0 h-[148px]"
        />
      </div>

      {/* Bottom celebratory copy & thumb-zone CTA cluster */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={MOTION_PRESETS.easeCalm}
        className="relative z-10 px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-4"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--status-positive-border)] bg-[var(--status-positive-bg)] px-3 py-1 text-[11px] font-semibold tracking-[0.02em] text-[var(--status-positive-text)]">
          <IconCheck size={12} />
          <span>HOÀN THÀNH MỤC TIÊU · 3/3 CHẶNG</span>
        </span>

        {safeGoal && (
          <p className="mt-2.5 truncate text-[13px] font-medium leading-[18px] text-[var(--text-secondary)]">
            {safeGoal.title}
          </p>
        )}

        <h1 className="t-display-1 mt-1.5 text-[var(--text-primary)]">
          Bạn đã đi tới đích theo đúng nhịp của riêng{'\u00A0'}mình.
        </h1>

        <p className="t-body-sm mt-2 text-[var(--text-secondary)]">
          Không vội vã, không so sánh — từng bước nhỏ bạn chọn giữ đã tạo nên kết quả hôm nay. Nghỉ ngơi một chút{'\u00A0'}nhé.
        </p>

        <div className="mt-3 flex items-center gap-2 rounded-[12px] border border-[#F3DFC1]/90 bg-[#FFF8EB]/95 px-3 py-2 text-[11.5px] font-medium leading-[16px] text-[#78562B]">
          <IconGift size={14} className="shrink-0 text-[#B45309]" />
          <span>
            {totalSteps} bước nhỏ trọn vẹn · Đã mở lại 1 chỗ trống &amp; lưu{'\u00A0'}quà{'\u00A0'}Chặng{'\u00A0'}3
          </span>
        </div>

        <div className="mt-4 space-y-2">
          <Button
            hierarchy="primary"
            fullWidth
            onClick={() => {
              if (safeGoal) {
                openRewardDetail(safeGoal.id, 3, 'PL.03_TO_PLAN');
              } else {
                navigate('PL.01a');
              }
            }}
          >
            Mở phần thưởng Chặng 3
          </Button>

          <Button
            hierarchy="ghost"
            fullWidth
            className="min-h-[44px] text-[var(--text-secondary)]"
            onClick={() => navigate('PL.01a')}
          >
            Về trang Kế hoạch
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
