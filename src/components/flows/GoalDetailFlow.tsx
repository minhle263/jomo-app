'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cleanPhaseTitle, ensureGoalPhases, getActivePhase } from '@/data/jomo-data';
import { useJomoStore } from '@/store/useJomoStore';
import { Button } from '@/components/ui/Button';
import { Tag } from '@/components/ui/ChipAndTag';
import { ProgressDotRow } from '@/components/ui/ProgressDotRow';
import { RewardTicketCard } from '@/components/ui/RewardTicketCard';
import {
  IconArrowLeft,
  IconCheck,
  IconChevronDown,
  IconChevronUp,
  IconGift,
  IconLock,
  IconMoreHorizontal,
} from '@/components/ui/Icons';

export function GoalDetailFlow() {
  const activeGoalId = useJomoStore((s) => s.activeGoalId);
  const goals = useJomoStore((s) => s.goals);
  const phaseCompleteModal = useJomoStore((s) => s.phaseCompleteModal);

  const goBack = useJomoStore((s) => s.goBack);
  const navigate = useJomoStore((s) => s.navigate);
  const toggleMicrostepDone = useJomoStore((s) => s.toggleMicrostepDone);
  const openAddStepForGoal = useJomoStore((s) => s.openAddStepForGoal);
  const openPhaseComplete = useJomoStore((s) => s.openPhaseComplete);
  const openGoalComplete = useJomoStore((s) => s.openGoalComplete);
  const openRewardDetail = useJomoStore((s) => s.openRewardDetail);
  const moveGoalToVault72h = useJomoStore((s) => s.moveGoalToVault72h);
  const showToast = useJomoStore((s) => s.showToast);

  const [menuOpen, setMenuOpen] = useState(false);
  const [showAllOldSteps, setShowAllOldSteps] = useState(false);
  const [celebratingPhaseIdx, setCelebratingPhaseIdx] = useState<1 | 2 | 3 | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const rawGoal =
    goals.find((g) => g.id === activeGoalId) ||
    goals.find((g) => g.status === 'active');

  if (!rawGoal) {
    return (
      <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-canvas)] px-5 pt-6">
        <Button hierarchy="icon_circle" ariaLabel="Quay lại" onClick={() => navigate('PL.01a')}>
          <IconArrowLeft size={18} />
        </Button>
        <p className="t-body mt-8 text-center text-[var(--text-secondary)]">
          Chưa tìm thấy lộ trình mục tiêu này.
        </p>
      </div>
    );
  }

  const goal = ensureGoalPhases(rawGoal);
  const activePhase = getActivePhase(goal);
  const completedPhases = goal.phases.filter((p) => p.status === 'completed');
  const lockedPhases = goal.phases.filter((p) => p.status === 'locked');
  const prevUnlockedPhase =
    activePhase.index > 1
      ? goal.phases.find(
          (p) =>
            p.index === activePhase.index - 1 &&
            (p.status === 'completed' || p.unlockedReward),
        )
      : undefined;

  const doneSteps = activePhase.steps.filter((s) => s.done);
  const pendingSteps = activePhase.steps.filter((s) => !s.done);

  const collapsedOlderCount = showAllOldSteps ? 0 : Math.max(0, doneSteps.length - 1);
  const visibleSteps = showAllOldSteps
    ? activePhase.steps
    : [
        ...(doneSteps.length > 0 ? [doneSteps[doneSteps.length - 1]] : []),
        ...pendingSteps,
      ];

  const handleToggleStep = (stepId: string) => {
    const res = toggleMicrostepDone(goal.id, stepId, { source: 'PL.02' });
    if (res.phaseJustCompleted && res.phaseIndex) {
      const idx = res.phaseIndex;
      setCelebratingPhaseIdx(idx);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        if (idx === 3) {
          openGoalComplete(goal.id);
        } else {
          openPhaseComplete(goal.id, idx);
        }
        setCelebratingPhaseIdx(null);
      }, 250);
    }
  };

  const isPhaseCelebrating = (idx: 1 | 2 | 3) =>
    celebratingPhaseIdx === idx ||
    (phaseCompleteModal?.goalId === goal.id && phaseCompleteModal?.phaseIndex === idx);

  const handleTicketTap = () => {
    if (activePhase.unlockedReward) {
      openRewardDetail(goal.id, activePhase.index, 'NONE');
      return;
    }
    showToast({
      kind: 'info',
      message: `Xong nốt bước cuối Chặng ${activePhase.index} là phần thưởng này về tay bạn nhé`,
      durationMs: 2500,
    });
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-canvas)] px-5 pb-[calc(32px+env(safe-area-inset-bottom))] pt-[calc(14px+env(safe-area-inset-top))]">
      {/* Top Bar: Back 44x44 + Title + More 44x44 */}
      <div className="relative flex h-[44px] items-center justify-between">
        <Button hierarchy="icon_circle" ariaLabel="Quay lại" onClick={goBack}>
          <IconArrowLeft size={18} />
        </Button>

        <h1 className="t-title-card text-[var(--text-primary)]">Lộ trình mục tiêu</h1>

        <div className="relative">
          <Button
            hierarchy="icon_circle"
            ariaLabel="Tùy chọn mục tiêu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <IconMoreHorizontal size={20} />
          </Button>

          {menuOpen && (
            <div className="absolute right-0 top-[50px] z-30 w-[196px] overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1 shadow-[var(--shadow-floating)]">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  moveGoalToVault72h(goal.id);
                }}
                className="t-body-sm block w-full px-4 py-2.5 text-left text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
              >
                Cất Kho 72 giờ
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('PL.01a');
                }}
                className="t-body-sm block w-full px-4 py-2.5 text-left text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
              >
                Về trang Kế hoạch
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 flex-1 space-y-3">
        {/* Hero Goal Card + 3-Phase Dot Check Matrix (Surface/Card_Ambient_Glow) */}
        <div
          style={{ background: 'var(--surface-card-ambient-glow)' }}
          className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] px-5 py-4 shadow-[var(--shadow-card)]"
        >
          <Tag
            tone="neutral"
            className="border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
          >
            {goal.orientationTag}
          </Tag>

          <h2 className="t-heading-2 mt-2 text-[var(--text-primary)]">{goal.title}</h2>

          <div className="mt-3 space-y-2">
            {goal.phases.map((p) => (
              <ProgressDotRow
                key={p.id}
                phase={isPhaseCelebrating(p.index) ? { ...p, status: 'completed' } : p}
              />
            ))}
          </div>

          <p className="t-caption mt-3 text-[var(--text-secondary)]">
            {isPhaseCelebrating(activePhase.index) || pendingSteps.length === 0
              ? `Chặng ${activePhase.index}/3 · Đã xong ${activePhase.steps.length}/${activePhase.steps.length} bước & mở khóa Hành trang`
              : `Chặng ${activePhase.index}/3 · Còn ${pendingSteps.length} bước nữa để mở hành trang${
                  activePhase.index < 3 ? ` & Chặng ${activePhase.index + 1}` : ''
                }`}
          </p>
        </div>

        {/* Completed earlier phases summary cards */}
        {completedPhases.map((cp) => (
          <button
            key={cp.id}
            type="button"
            onClick={() => openRewardDetail(goal.id, cp.index, 'NONE')}
            className="flex w-full items-center justify-between gap-2 rounded-[var(--radius-card)] border border-[#F3DFC1] bg-[#FFF8EB] px-4 py-3 text-left transition-opacity hover:opacity-95"
          >
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center rounded-full bg-[var(--status-positive-bg)] px-2.5 py-0.5 text-[11.5px] font-semibold whitespace-nowrap text-[var(--status-positive-text)]">
                  Hoàn thành
                </span>
                <span className="t-caption text-[#78562B]">Chặng {cp.index}</span>
              </div>
              <div className="t-label-control text-[#181716]">
                {cleanPhaseTitle(cp.title, cp.title)}
              </div>
              <div className="t-caption text-[#78562B]">
                Đã xong {cp.steps.length}/{cp.steps.length} bước
                {cp.reflectionMood ? ` · ${cp.reflectionMood}` : ''}
              </div>
            </div>
            <span className="t-caption inline-flex min-h-[36px] shrink-0 items-center whitespace-nowrap rounded-full border border-[#F3DFC1] bg-white px-3 font-semibold text-[#B45309] shadow-xs">
              Mở hành trang ›
            </span>
          </button>
        ))}

        {/* Active Phase Detail Card — 4-tier visual hierarchy per uiux skill */}
        <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]">
          {/* Tier 1: Eyebrow + step count on left, understated + Thêm pill on right */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              {pendingSteps.length === 0 ? (
                <>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5E5B57]">
                    CHẶNG {activePhase.index}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-[#E8F5EE] px-2 py-0.5 text-[11px] font-semibold text-[#166534]">
                    Hoàn thành
                  </span>
                </>
              ) : (
                <>
                  <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#181716]" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5E5B57]">
                    CHẶNG {activePhase.index} · ĐANG ĐI
                  </span>
                </>
              )}
              <span className="text-[12px] font-medium tabular-nums text-[#5E5B57]">
                · {doneSteps.length}/{activePhase.steps.length} bước
              </span>
            </div>

            <button
              type="button"
              onClick={() => openAddStepForGoal(goal.id, 'PL.02')}
              className="-my-1.5 -mr-1 inline-flex min-h-[44px] shrink-0 items-center justify-center px-1"
            >
              <span className="inline-flex h-[32px] items-center rounded-full bg-[#F5F5F4] px-3 text-[12px] font-semibold whitespace-nowrap text-[#181716] transition-colors hover:bg-[#EBEBEA]">
                + Thêm
              </span>
            </button>
          </div>

          {/* Tier 2: Full-width primary visual anchor (h3) */}
          <h3 className="mt-1 text-[18px] font-bold leading-[1.3] text-[#181716]">
            {cleanPhaseTitle(activePhase.title, activePhase.title)}
          </h3>

          {goal.roadmapStatus === 'loading' && (
            <div className="mt-2.5 flex items-center gap-2 rounded-[12px] bg-[var(--bg-surface-muted)] px-3 py-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#B45309]" />
              <span className="t-caption text-[var(--text-secondary)]">
                Đang hoàn thiện các bước gợi ý riêng cho Chặng {activePhase.index}–3...
              </span>
            </div>
          )}

          {/* Tier 3: Main actionable step checklist separated by subtle divider */}
          <div className="mt-3 space-y-2 border-t border-[#EBEBEA] pt-3">
            {prevUnlockedPhase && (
              <button
                type="button"
                onClick={() => openRewardDetail(goal.id, prevUnlockedPhase.index, 'NONE')}
                className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#F3DFC1] bg-[#FFF8EB] px-3 py-1.5 text-left text-[12px] font-medium text-[#78562B] transition-opacity hover:opacity-90"
              >
                <IconGift size={13} className="shrink-0 text-[#B45309]" />
                <span className="truncate">
                  Hỗ trợ sẵn có từ Chặng {prevUnlockedPhase.index}:{' '}
                  <strong className="font-semibold text-[#181716]">
                    {prevUnlockedPhase.reward.partnerName || prevUnlockedPhase.reward.title}
                  </strong>
                </span>
                <span aria-hidden="true" className="shrink-0 font-semibold text-[#B45309]">
                  ›
                </span>
              </button>
            )}

            {doneSteps.length > 1 && (
              <button
                type="button"
                onClick={() => setShowAllOldSteps((v) => !v)}
                className="t-caption inline-flex items-center gap-1 py-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <span>
                  ✓ {doneSteps.length - 1} bước trước đã hoàn thành
                  {collapsedOlderCount > 0 ? '' : ' (thu gọn)'}
                </span>
                {showAllOldSteps ? <IconChevronUp size={13} /> : <IconChevronDown size={13} />}
              </button>
            )}

            {visibleSteps.map((step, idx) => {
              const isShimmerStep = goal.roadmapStatus === 'loading' && idx > 0;
              if (isShimmerStep) {
                return (
                  <div
                    key={step.id}
                    aria-hidden="true"
                    className="flex w-full items-center gap-2 py-0.5"
                  >
                    <span className="flex h-[44px] w-[44px] shrink-0 items-center justify-center">
                      <span className="h-[24px] w-[24px] animate-pulse rounded-full bg-[var(--bg-surface-muted)]" />
                    </span>
                    <div className="min-w-0 flex-1 space-y-1.5 py-1">
                      <div className="h-4 w-[88%] animate-pulse rounded-[6px] bg-[var(--bg-surface-muted)]" />
                      <div className="h-3 w-[42%] animate-pulse rounded-[6px] bg-[var(--bg-surface-muted)]" />
                    </div>
                  </div>
                );
              }
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => handleToggleStep(step.id)}
                  className="flex w-full items-center gap-2 text-left"
                >
                  <span className="flex h-[44px] w-[44px] shrink-0 items-center justify-center">
                    <span
                      className={`flex h-[24px] w-[24px] items-center justify-center rounded-full border transition-colors ${
                        step.done
                          ? 'border-[var(--action-primary-solid)] bg-[var(--action-primary-solid)] text-white'
                          : 'border-[var(--border-control)] bg-[var(--bg-surface)]'
                      }`}
                    >
                      {step.done && <IconCheck size={13} />}
                    </span>
                  </span>

                  <div className="min-w-0 flex-1 py-1">
                    <p
                      className={`t-body-sm transition-colors ${
                        step.done
                          ? 'text-[var(--text-secondary)] line-through'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="t-caption text-[var(--text-secondary)]">
                      {step.durationLabel}
                      {step.scheduleLabel && step.scheduleLabel !== 'Đã xong'
                        ? ` · ${step.scheduleLabel}`
                        : ''}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Tier 4a: Subtle Positive completion bridge when 4/4 steps done */}
          {pendingSteps.length === 0 && activePhase.unlockedReward && (
            <div className="mt-3 flex items-center justify-between gap-2 rounded-[14px] border border-[#C5E4D3] bg-[#E8F5EE] px-3 py-1">
              <span className="inline-flex min-w-0 items-center gap-1 whitespace-nowrap text-[12px] font-semibold text-[#166534]">
                <IconCheck size={13} className="shrink-0" />
                <span>Hoàn thành Chặng {activePhase.index}</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  activePhase.index === 3
                    ? openGoalComplete(goal.id)
                    : openPhaseComplete(goal.id, activePhase.index)
                }
                className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap text-[12px] font-bold text-[#166534] hover:opacity-80"
              >
                {activePhase.index < 3
                  ? `Tiếp tục sang Chặng ${activePhase.index + 1} ›`
                  : 'Hoàn tất mục tiêu ›'}
              </button>
            </div>
          )}

          {/* Tier 4b: Warm Honey-Gold Notched Reward Ticket Card */}
          <div className="mt-3.5">
            <RewardTicketCard
              phaseIndex={activePhase.index}
              reward={activePhase.reward}
              unlocked={activePhase.unlockedReward}
              loading={goal.roadmapStatus === 'loading'}
              doneCount={doneSteps.length}
              totalSteps={activePhase.steps.length}
              notchBg="#FFFFFF"
              onPress={handleTicketTap}
            />
          </div>
        </div>

        {/* Soft-locked upcoming Phases — tappable with calm toast to prevent Clarity dead clicks */}
        {lockedPhases.map((lp) => (
          <button
            key={lp.id}
            type="button"
            onClick={() =>
              showToast({
                kind: 'info',
                message: 'Hoàn thành Chặng hiện tại để mở khóa chặng này nhé',
                durationMs: 2500,
              })
            }
            className="flex w-full items-center justify-between gap-2 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-4 py-3 text-left transition-opacity hover:opacity-90"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <IconLock size={18} className="shrink-0 text-[var(--text-secondary)]" />
              <div className="min-w-0">
                <div className="t-label-control text-[var(--text-secondary)]">
                  Chặng {lp.index} · {cleanPhaseTitle(lp.title, lp.title)}
                </div>
                <div className="t-caption text-[var(--text-secondary)]">
                  {lp.steps.length} bước nhỏ · {lp.index === 2 ? 'Mở sau Chặng 1' : 'Chặng về đích'}
                </div>
              </div>
            </div>

            <span className="t-caption inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-white/85 px-3 py-1 text-[var(--text-secondary)]">
              <IconGift size={12} />
              <span>Hành trang</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
