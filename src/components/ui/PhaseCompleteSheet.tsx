'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ensureGoalPhases,
  type PhaseReflectionMood,
} from '@/data/jomo-data';
import { MOTION_PRESETS } from '@/lib/motion';
import { useJomoStore } from '@/store/useJomoStore';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/ChipAndTag';
import { RewardTicketCard } from '@/components/ui/RewardTicketCard';
import { IconClose, IconCopy, IconGift } from '@/components/ui/Icons';

const MOODS: PhaseReflectionMood[] = ['Vững hơn', 'Vừa sức', 'Hơi thử thách'];

function getBrandInitials(name: string | undefined): string {
  const clean = (name || '').trim();
  if (!clean) return 'Đ';
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

export function PhaseCompleteSheet() {
  const overlay = useJomoStore((s) => s.overlay);
  const goals = useJomoStore((s) => s.goals);
  const phaseCompleteModal = useJomoStore((s) => s.phaseCompleteModal);
  const rewardDetailModal = useJomoStore((s) => s.rewardDetailModal);

  const navigate = useJomoStore((s) => s.navigate);
  const closeOverlay = useJomoStore((s) => s.closeOverlay);
  const setPhaseReflectionMood = useJomoStore((s) => s.setPhaseReflectionMood);
  const advanceToNextPhase = useJomoStore((s) => s.advanceToNextPhase);
  const stayInCurrentPhase = useJomoStore((s) => s.stayInCurrentPhase);
  const openRewardDetail = useJomoStore((s) => s.openRewardDetail);
  const closeRewardDetail = useJomoStore((s) => s.closeRewardDetail);
  const showToast = useJomoStore((s) => s.showToast);

  const [copied, setCopied] = useState(false);

  const copyTextWithToast = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback safely ignored
    }
    showToast({ kind: 'info', message, durationMs: 2500 });
  };

  // Target data for PP.03
  const ppGoal = phaseCompleteModal
    ? goals.find((g) => g.id === phaseCompleteModal.goalId)
    : null;
  const ppSafeGoal = ppGoal ? ensureGoalPhases(ppGoal) : null;
  const ppPhase =
    ppSafeGoal && phaseCompleteModal
      ? ppSafeGoal.phases.find((p) => p.index === phaseCompleteModal.phaseIndex)
      : null;

  // Target data for Reward Detail Sheet
  const rdGoal = rewardDetailModal
    ? goals.find((g) => g.id === rewardDetailModal.goalId)
    : null;
  const rdSafeGoal = rdGoal ? ensureGoalPhases(rdGoal) : null;
  const rdPhase =
    rdSafeGoal && rewardDetailModal
      ? rdSafeGoal.phases.find((p) => p.index === rewardDetailModal.phaseIndex)
      : null;

  // All unlocked rewards across all goals (for PR.01 Rewards List Sheet)
  const unlockedRewards = goals.flatMap((raw) => {
    const g = ensureGoalPhases(raw);
    return g.phases
      .filter((p) => p.unlockedReward)
      .map((p) => ({ goal: g, phase: p }));
  });

  const isPpOpen = overlay === 'PP.03' && Boolean(ppSafeGoal && ppPhase);
  const isRewardOpen = overlay === 'REWARD_DETAIL' && Boolean(rdSafeGoal && rdPhase);

  const handleCopyReward = async () => {
    if (!rdPhase || !rdSafeGoal) return;
    const code = rdPhase.reward.partnerCode || 'JOMO-PERK';
    await copyTextWithToast(
      code,
      `Đã sao chép mã ${code} · Dán tại ứng dụng đối tác để trải nghiệm`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <>
      {/* 1. PP.03_Sheet_PhaseComplete (Uses unified Honey-Gold Notched RewardTicketCard) */}
      <AnimatePresence>
        {isPpOpen && ppSafeGoal && ppPhase && (
          <div className="fixed inset-0 z-50 mx-auto flex max-w-[412px] items-end justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => stayInCurrentPhase(ppSafeGoal.id, ppPhase.index)}
              className="absolute inset-0 bg-[var(--bg-scrim)]"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={MOTION_PRESETS.springSheet}
              style={{ background: 'var(--surface-sheet-ambient-glow)' }}
              className="relative z-10 w-full rounded-t-[var(--radius-lg)] border border-b-0 border-[var(--border-subtle)] px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3 shadow-[var(--shadow-floating)]"
            >
              <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-[var(--border-control)]/40" />

              {/* Phase Completion Heading */}
              <div>
                <h2 className="t-heading-2 mt-1 text-[var(--text-primary)]">
                  {`Bạn đã nhận được phần thưởng Chặng ${ppPhase.index}`}
                </h2>
                <p className="t-body-sm mt-1 text-[var(--text-secondary)]">
                  {ppPhase.steps.length}/{ppPhase.steps.length} bước nhỏ đã xong theo đúng nhịp riêng của bạn.
                </p>
              </div>

              {/* Quick Reflection */}
              <div className="mt-4">
                <p className="t-caption text-[var(--text-secondary)]">
                  Chặng vừa rồi với bạn thế nào? (Không bắt buộc)
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {MOODS.map((m) => (
                    <Chip
                      key={m}
                      selected={(ppPhase.reflectionMood || 'Vững hơn') === m}
                      onClick={() => setPhaseReflectionMood(ppSafeGoal.id, ppPhase.index, m)}
                    >
                      {m}
                    </Chip>
                  ))}
                </div>
              </div>

              {/* Shared Honey-Gold Notched Reward Ticket Card */}
              <div className="mt-4">
                <RewardTicketCard
                  phaseIndex={ppPhase.index}
                  reward={ppPhase.reward}
                  unlocked={true}
                  doneCount={ppPhase.steps.length}
                  totalSteps={ppPhase.steps.length}
                  notchBg="#FFFFFF"
                  onPress={() => openRewardDetail(ppSafeGoal.id, ppPhase.index, 'PP.03')}
                />
              </div>

              {/* Bottom 2 CTAs */}
              <div className="mt-5 space-y-2">
                <Button
                  hierarchy="primary"
                  fullWidth
                  onClick={() => advanceToNextPhase(ppSafeGoal.id, ppPhase.index)}
                >
                  {ppPhase.index === 3
                    ? 'Hoàn tất & Về Kế hoạch'
                    : `Tiếp tục sang Chặng ${ppPhase.index + 1}`}
                </Button>

                <Button
                  hierarchy="ghost"
                  fullWidth
                  onClick={() => stayInCurrentPhase(ppSafeGoal.id, ppPhase.index)}
                >
                  Để sau, ở lại Chặng {ppPhase.index}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. PR.01 Rewards List Bottom Sheet (all unlocked tickets + gentle empty state) */}
      <BottomSheet
        open={overlay === 'REWARDS_LIST'}
        onClose={closeOverlay}
        title="Phần thưởng đã nhận"
        subtitle={
          unlockedRewards.length > 0
            ? `${unlockedRewards.length} hành trang bạn đã tự tay mở khóa theo nhịp riêng.`
            : undefined
        }
      >
        {unlockedRewards.length === 0 ? (
          <div className="flex flex-col items-center py-6 text-center">
            <div className="flex h-[56px] w-[56px] items-center justify-center rounded-[16px] border border-[#F3DFC1] bg-[#FFF8EB] text-[#B45309]">
              <IconGift size={24} />
            </div>
            <p className="t-body-sm mt-3.5 max-w-[290px] text-[var(--text-secondary)]">
              Hoàn thành trọn 1 chặng trong Kế hoạch để mở khóa phần thưởng đầu tiên nhé
            </p>
            <div className="mt-5 flex w-full flex-col gap-2">
              <Button
                hierarchy="primary"
                fullWidth
                onClick={() => {
                  closeOverlay();
                  navigate('PL.01a');
                }}
              >
                Xem Kế hoạch
              </Button>
              <Button hierarchy="ghost" fullWidth onClick={closeOverlay}>
                Đóng
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            {unlockedRewards.map(({ goal, phase }) => (
              <RewardTicketCard
                key={`${goal.id}-${phase.index}`}
                phaseIndex={phase.index}
                reward={phase.reward}
                unlocked={true}
                doneCount={phase.steps.length}
                totalSteps={phase.steps.length}
                notchBg="#FFFFFF"
                kickerText={
                  phase.reward.label ||
                  `ĐẶC QUYỀN CHẶNG ${phase.index} · ${(phase.reward.partnerName || 'Đối tác').toUpperCase()}`
                }
                footerLeftOverride={goal.title}
                footerRightOverride="Nhận đặc quyền ›"
                onPress={() => openRewardDetail(goal.id, phase.index, 'REWARDS_LIST')}
              />
            ))}
          </div>
        )}
      </BottomSheet>

      {/* 3. Reward Detail Sheet ("Mở xem ›") showcasing User Gift Illustration (Honey-Gold palette) */}
      <AnimatePresence>
        {isRewardOpen && rdSafeGoal && rdPhase && (
          <div className="fixed inset-0 z-50 mx-auto flex max-w-[412px] items-end justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeRewardDetail}
              className="absolute inset-0 bg-[var(--bg-scrim)]"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={MOTION_PRESETS.springSheet}
              style={{ background: 'var(--surface-sheet-ambient-glow)' }}
              className="relative z-10 flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[var(--radius-lg)] shadow-[var(--shadow-floating)]"
            >
              {/* Clean Full-bleed Header Gift Illustration */}
              <div className="relative h-[182px] w-full shrink-0 overflow-hidden bg-[#FFF8EB]">
                <img
                  src="/assets/reward-gift-unlock.jpg"
                  alt="Mở hộp quà hành trang Chặng hoàn thành"
                  className="h-full w-full object-cover object-center"
                />
                <div
                  style={{ background: 'var(--grad-hero-fade-bottom)' }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
                />
                <button
                  type="button"
                  aria-label="Đóng"
                  onClick={closeRewardDetail}
                  className="absolute right-4 top-4 inline-flex h-[40px] w-[40px] items-center justify-center rounded-full bg-white/85 text-[var(--text-primary)] shadow-sm backdrop-blur-sm hover:bg-white"
                >
                  <IconClose size={18} />
                </button>
              </div>

              <div className="no-scrollbar overflow-y-auto px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-2">
                {/* Brand Partnership Identity Row */}
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F3DFC1] bg-[#FFF8EB] text-[12px] font-bold tracking-[0.02em] text-[#B45309]"
                    >
                      {getBrandInitials(rdPhase.reward.partnerName)}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium leading-[14px] text-[var(--text-secondary)]">
                        Đối tác đồng hành
                      </div>
                      <div className="truncate text-[14px] font-bold leading-[18px] text-[var(--text-primary)]">
                        {rdPhase.reward.partnerName || 'Đối tác đồng hành'}
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#F3DFC1] bg-[#FFF8EB] px-2.5 py-1 text-[11px] font-semibold text-[#B45309]">
                    <IconGift size={12} />
                    <span>
                      {rdPhase.index < 3
                        ? `Hỗ trợ Chặng ${rdPhase.index + 1}`
                        : 'Ứng dụng sau Chặng 3'}
                    </span>
                  </span>
                </div>

                <h2 className="t-heading-2 mt-3 text-[var(--text-primary)]">
                  {rdPhase.reward.title}
                </h2>
                <p className="t-caption mt-1 text-[var(--text-secondary)]">
                  Dành cho mục tiêu: {rdSafeGoal.title}
                </p>

                {rdPhase.reward.whyItFits && (
                  <p className="t-body-sm mt-2.5 leading-[21px] text-[var(--text-primary)]">
                    {rdPhase.reward.whyItFits}
                  </p>
                )}

                <div className="mt-3.5 space-y-2.5">
                  {rdPhase.reward.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[#F3DFC1]/75 bg-white/95 px-3.5 py-3"
                    >
                      <span className="t-caption mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FEF3C7] font-semibold text-[#B45309]">
                        {idx + 1}
                      </span>
                      <p className="t-body-sm text-[var(--text-primary)]">{item}</p>
                    </div>
                  ))}
                </div>

                {rdPhase.reward.partnerCode && (
                  <div className="mt-3.5 flex items-center justify-between gap-3 rounded-[14px] border border-dashed border-[#D97706]/45 bg-[#FFF8EB] px-3.5 py-2.5">
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-semibold tracking-[0.04em] text-[#B45309]">
                        MÃ TRẢI NGHIỆM
                      </div>
                      <div className="mt-0.5 font-mono text-[15px] font-bold tracking-[0.06em] text-[#181716]">
                        {rdPhase.reward.partnerCode}
                      </div>
                    </div>
                    <span className="t-caption shrink-0 whitespace-nowrap rounded-full border border-[#F3DFC1] bg-white px-2.5 py-1 font-medium text-[#78562B]">
                      {rdPhase.reward.perkType || 'Đặc quyền đối tác'}
                    </span>
                  </div>
                )}

                <div className="mt-5 space-y-2">
                  <Button hierarchy="primary" fullWidth onClick={() => void handleCopyReward()}>
                    <IconCopy size={16} />
                    <span>
                      {copied
                        ? 'Đã sao chép mã · Sẵn sàng dùng'
                        : rdPhase.index < 3
                          ? `Sao chép mã · Hỗ trợ Chặng ${rdPhase.index + 1}`
                          : 'Sao chép mã · Ứng dụng thực tế'}
                    </span>
                  </Button>
                  <Button hierarchy="ghost" fullWidth onClick={closeRewardDetail}>
                    Để sau · Không bắt buộc
                  </Button>
                </div>

                <p className="mt-3 text-center text-[11.5px] leading-[17px] text-[#78716C]">
                  {rdPhase.index < 3
                    ? `Đặc quyền đối tác tùy chọn giúp bạn thực hành Chặng ${rdPhase.index + 1} nhẹ hơn. Không cài hay hết hạn trải nghiệm, bạn vẫn đi tiếp bình thường trong JOMO.`
                    : 'Đặc quyền đối tác tùy chọn hỗ trợ bạn ứng dụng thực tế sau khi xong Chặng 3. Bạn không cần kích hoạt vẫn hoàn thành trọn vẹn lộ trình.'}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
