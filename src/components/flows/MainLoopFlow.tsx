'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ARCHETYPES,
  ensureGoalPhases,
  getActivePhase,
  getActivePhaseSteps,
  type DurationLabel,
  type GoalItem,
  type MicroStep,
} from '@/data/jomo-data';
import { formatRemaining72h, getMaxSlots } from '@/lib/rules';
import { MOTION_PRESETS } from '@/lib/motion';
import { useJomoStore } from '@/store/useJomoStore';
import { Button } from '@/components/ui/Button';
import { Tag } from '@/components/ui/ChipAndTag';
import { BottomNavV2 } from '@/components/ui/BottomNavV2';
import {
  IconArchive,
  IconCheck,
  IconChevronRight,
  IconChevronUp,
  IconEdit,
  IconPlus,
  IconSparkle,
  IconUser,
} from '@/components/ui/Icons';

function durationToMinutes(dur: DurationLabel): number {
  if (dur === '5 phút') return 5;
  if (dur === '10–15 phút') return 15;
  return 20;
}

type TodayPreviewItem =
  | {
      kind: 'step';
      goal: GoalItem;
      phaseIndex: 1 | 2 | 3;
      totalPhases: number;
      step: MicroStep;
    }
  | {
      kind: 'phase_ready';
      goal: GoalItem;
      phaseIndex: 1 | 2 | 3;
      totalPhases: number;
    };

function pickTodayPreviewSteps(activeGoals: GoalItem[], maxSlots: number): TodayPreviewItem[] {
  if (activeGoals.length === 0) return [];

  // Single active goal edge case: show last completed (if any) + next pending, max 2 rows
  if (activeGoals.length === 1) {
    const goal = activeGoals[0];
    const phase = getActivePhase(goal);
    const totalPhases = goal.phases.length || 3;
    const doneSteps = phase.steps.filter((s) => s.done);
    const pendingSteps = phase.steps.filter((s) => !s.done);

    if (pendingSteps.length === 0) {
      return [{ kind: 'phase_ready', goal, phaseIndex: phase.index, totalPhases }];
    }

    const out: TodayPreviewItem[] = [];
    if (doneSteps.length > 0) {
      out.push({
        kind: 'step',
        goal,
        phaseIndex: phase.index,
        totalPhases,
        step: doneSteps[doneSteps.length - 1],
      });
    }
    out.push({
      kind: 'step',
      goal,
      phaseIndex: phase.index,
      totalPhases,
      step: pendingSteps[0],
    });
    return out;
  }

  // Option A (Multi-goal summary): 1 representative step/status per active goal's current phase
  return activeGoals.slice(0, maxSlots).map((goal) => {
    const phase = getActivePhase(goal);
    const totalPhases = goal.phases.length || 3;
    const pendingSteps = phase.steps.filter((s) => !s.done);
    if (pendingSteps.length > 0) {
      return {
        kind: 'step',
        goal,
        phaseIndex: phase.index,
        totalPhases,
        step: pendingSteps[0],
      };
    }
    return {
      kind: 'phase_ready',
      goal,
      phaseIndex: phase.index,
      totalPhases,
    };
  });
}

function pickAccordionPreviewSteps(steps: MicroStep[]): MicroStep[] {
  const doneSteps = steps.filter((s) => s.done);
  const pendingSteps = steps.filter((s) => !s.done);
  if (doneSteps.length > 0 && pendingSteps.length > 0) {
    return [doneSteps[doneSteps.length - 1], pendingSteps[0]];
  }
  if (pendingSteps.length > 0) {
    return pendingSteps.slice(0, 2);
  }
  return steps.slice(-2);
}

export function MainLoopFlow() {
  const screen = useJomoStore((s) => s.screen);
  const profile = useJomoStore((s) => s.profile);
  const goals = useJomoStore((s) => s.goals);
  const demoTimeOffsetMs = useJomoStore((s) => s.demoTimeOffsetMs);

  const navigate = useJomoStore((s) => s.navigate);
  const openOverlay = useJomoStore((s) => s.openOverlay);
  const openNewFilter = useJomoStore((s) => s.openNewFilter);
  const openGoalDetail = useJomoStore((s) => s.openGoalDetail);
  const openGoalComplete = useJomoStore((s) => s.openGoalComplete);
  const openAddStepForGoal = useJomoStore((s) => s.openAddStepForGoal);
  const toggleMicrostepDone = useJomoStore((s) => s.toggleMicrostepDone);
  const moveGoalToVault72h = useJomoStore((s) => s.moveGoalToVault72h);
  const releaseVaultedGoal = useJomoStore((s) => s.releaseVaultedGoal);
  const restoreVaultedGoal = useJomoStore((s) => s.restoreVaultedGoal);
  const logRestDayToday = useJomoStore((s) => s.logRestDayToday);

  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [rippleKey, setRippleKey] = useState(0);
  const goalCompleteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (goalCompleteTimerRef.current) clearTimeout(goalCompleteTimerRef.current);
    };
  }, []);

  const handleOuterStepToggle = (goalId: string, stepId: string) => {
    const res = toggleMicrostepDone(goalId, stepId, { source: 'OUTSIDE' });
    if (res.phaseJustCompleted && res.phaseIndex === 3) {
      if (goalCompleteTimerRef.current) clearTimeout(goalCompleteTimerRef.current);
      goalCompleteTimerRef.current = setTimeout(() => {
        openGoalComplete(goalId);
      }, 250);
    }
  };

  const archetype = profile?.archetype || 'B';
  const groupConfig = ARCHETYPES[archetype];
  const maxSlots = getMaxSlots(archetype);
  const effectiveNow = Date.now() + demoTimeOffsetMs;
  const activeGoals = goals.filter((g) => g.status === 'active').map(ensureGoalPhases);
  const vaultedGoals = goals.filter((g) => g.status === 'vaulted_72h').map(ensureGoalPhases);

  if (screen === 'HM.01') {
    const todaySteps = pickTodayPreviewSteps(activeGoals, maxSlots);

    return (
      <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-canvas)] pt-[calc(14px+env(safe-area-inset-top))]">
        <div className="flex-1 space-y-5 px-5 pb-4">
          {/* Header greeting + clean outlined circular Profile button */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="t-display-1 text-[var(--text-primary)]">
                Chào {profile?.name || 'bạn'}
              </h1>
              <p className="t-body-sm text-[var(--text-secondary)]">
                Giữ nhịp độ của riêng mình nhé
              </p>
            </div>
            <button
              type="button"
              aria-label="Mở hồ sơ"
              onClick={() => navigate('PR.01')}
              className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-card)] hover:bg-[var(--bg-surface-muted)]"
            >
              <IconUser size={19} />
            </button>
          </div>

          {/* Hero Card matching Figma HM.01 with archetype-aware object-position framing */}
          <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <div className="relative h-[132px] w-full overflow-hidden">
              <img
                src={groupConfig.heroWideSrc}
                alt={groupConfig.name}
                style={{ objectPosition: groupConfig.heroObjectPosition }}
                className="h-full w-full object-cover"
              />
              <div className="absolute right-3 top-3 flex items-center gap-2">
                <span
                  style={{
                    background: 'var(--glass-badge-dark-bg)',
                    backdropFilter: 'var(--blur-glass)',
                  }}
                  className="t-caption inline-flex h-[34px] min-w-[50px] items-center justify-center rounded-full border border-white/15 px-3 font-semibold text-white"
                >
                  {activeGoals.length}/{maxSlots}
                </span>
                <motion.button
                  type="button"
                  aria-label="Đổi nhịp"
                  whileTap={{ scale: 0.94 }}
                  transition={MOTION_PRESETS.springTactile}
                  onClick={() => openOverlay('PP.01')}
                  style={{
                    background: 'var(--glass-badge-dark-bg)',
                    backdropFilter: 'var(--blur-glass)',
                  }}
                  className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-full border border-white/15 text-white"
                >
                  <IconEdit size={15} />
                </motion.button>
              </div>
            </div>

            <div className="p-4">
              <h2 className="t-heading-2 text-[var(--text-primary)]">{groupConfig.name}</h2>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {(profile?.orientations || []).map((ori) => (
                  <Tag key={ori} tone="neutral">
                    {ori}
                  </Tag>
                ))}
              </div>
            </div>
          </div>

          {/* Bước nhỏ hôm nay (3-state: 0 goals dashed [+], active todaySteps, all done calm) */}
          <div>
            <div className="flex items-center justify-between">
              <h3 className="t-title-card text-[var(--text-primary)]">Bước nhỏ hôm nay</h3>
              {activeGoals.length > 0 && (
                <button
                  type="button"
                  onClick={() => navigate('PL.01a')}
                  className="t-label-control text-[var(--text-primary)] hover:opacity-80"
                >
                  Xem tất cả ›
                </button>
              )}
            </div>

            {activeGoals.length === 0 ? (
              <button
                type="button"
                onClick={openNewFilter}
                className="mt-2.5 flex w-full items-center gap-3.5 rounded-[20px] border-[1.5px] border-dashed border-[#827E7A] bg-[var(--bg-surface)] px-4 py-4 text-left shadow-[var(--shadow-card)] transition-colors hover:bg-[var(--bg-surface-muted)]"
              >
                <span className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface-muted)] text-[var(--text-primary)]">
                  <IconPlus size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="t-title-card text-[var(--text-primary)]">
                    Bắt đầu mục tiêu đầu tiên
                  </div>
                  <p className="t-body-sm mt-0.5 text-[var(--text-secondary)]">
                    Lọc nhẹ 10 giây để chọn đúng việc đáng giữ nhé.
                  </p>
                </div>
              </button>
            ) : todaySteps.length === 0 ? (
              <div className="mt-2.5 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]">
                <p className="t-body-sm text-[var(--text-secondary)]">
                  Hôm nay danh sách đang thoáng. Khi nào nảy ra ý định mới, hãy lọc nhẹ trước khi bắt tay làm nhé.
                </p>
              </div>
            ) : (
              <div className="mt-2.5 divide-y divide-[var(--border-subtle)] overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
                {todaySteps.map((item) => {
                  const contextLabel = `Đợt ${item.phaseIndex}/${item.totalPhases} · ${item.goal.title}`;

                  if (item.kind === 'phase_ready') {
                    return (
                      <button
                        key={`${item.goal.id}-phase-ready`}
                        type="button"
                        onClick={() => openGoalDetail(item.goal.id)}
                        className="flex w-full items-center gap-1.5 px-4 py-3 text-left transition-colors hover:bg-[var(--bg-surface-muted)]/60"
                      >
                        <span className="-ml-2 flex h-[44px] w-[44px] shrink-0 items-center justify-center">
                          <span className="flex h-[24px] w-[24px] items-center justify-center rounded-full border border-[var(--status-positive-text)]/35 bg-[var(--status-positive-bg)] text-[var(--status-positive-text)]">
                            <IconCheck size={12} />
                          </span>
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11.5px] font-medium leading-[15px] text-[var(--text-secondary)]">
                            {contextLabel}
                          </p>
                          <p className="mt-0.5 text-[14px] font-semibold leading-[19px] text-[var(--status-positive-text)]">
                            {item.phaseIndex < 3
                              ? `Đã trọn Đợt ${item.phaseIndex} · Mở phần thưởng & sang Đợt ${item.phaseIndex + 1}`
                              : `Đã trọn Đợt ${item.phaseIndex} · Mở phần thưởng & hoàn tất`}
                          </p>
                        </div>
                        <IconChevronRight size={17} className="shrink-0 text-[var(--status-positive-text)]" />
                      </button>
                    );
                  }

                  const { goal, step } = item;
                  return (
                    <div
                      key={step.id}
                      className="flex w-full items-center gap-1.5 px-4 py-3 text-left"
                    >
                      <button
                        type="button"
                        aria-label={step.done ? 'Bỏ đánh dấu xong' : 'Đánh dấu đã xong'}
                        onClick={() => handleOuterStepToggle(goal.id, step.id)}
                        className="-ml-2 flex h-[44px] w-[44px] shrink-0 items-center justify-center"
                      >
                        <span
                          className={`flex h-[24px] w-[24px] items-center justify-center rounded-full border transition-colors ${
                            step.done
                              ? 'border-[var(--border-strong)] bg-[var(--action-primary-solid)] text-white'
                              : 'border-[1.5px] border-[var(--border-control)] bg-transparent'
                          }`}
                        >
                          {step.done && <IconCheck size={12} />}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openGoalDetail(goal.id)}
                        className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11.5px] font-medium leading-[15px] text-[var(--text-secondary)]">
                            {contextLabel}
                          </p>
                          <p
                            className={`mt-0.5 line-clamp-2 text-[14px] font-semibold leading-[19px] transition-all duration-200 ${
                              step.done
                                ? 'text-[var(--text-disabled)] line-through'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {step.title}
                          </p>
                          <p className="t-caption mt-0.5 text-[var(--text-secondary)]">
                            {step.durationLabel}
                            {step.scheduleLabel && step.scheduleLabel !== 'Đã xong'
                              ? ` · ${step.scheduleLabel}`
                              : ''}
                          </p>
                        </div>
                        <IconChevronRight size={17} className="shrink-0 text-[var(--text-secondary)]" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Banner_QuickFilter (hidden on 0 active goals when dashed card already points to FL.01) */}
          {activeGoals.length > 0 && (
            <div
              style={{ background: 'var(--grad-banner-fomo-tint)' }}
              className="flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border-subtle)] p-4 shadow-[var(--shadow-card)]"
            >
              <div>
                <div className="t-title-card text-[var(--text-primary)]">
                  Đang thấy chênh vênh khi lướt mạng?
                </div>
                <p className="t-body-sm mt-0.5 text-[var(--text-secondary)]">
                  Lọc nhanh 10 giây trước khi ôm thêm việc.
                </p>
              </div>
              <Button hierarchy="primary" className="min-h-[44px] shrink-0 px-4" onClick={openNewFilter}>
                Lọc ngay
              </Button>
            </div>
          )}
        </div>

        <BottomNavV2
          activeTab="Home"
          onSelectHome={() => navigate('HM.01')}
          onSelectPlan={() => navigate('PL.01a')}
          onNewFilter={openNewFilter}
        />
      </div>
    );
  }

  // PL.01a or PL.01b
  const isActiveTab = screen === 'PL.01a';

  const handleRestDayTap = () => {
    logRestDayToday();
    setRippleKey((k) => k + 1);
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-canvas)] pt-[calc(14px+env(safe-area-inset-top))]">
      <div className="flex-1 px-5 pb-4">
        <div className="flex items-center justify-between">
          <h1 className="t-display-1 text-[var(--text-primary)]">Kế hoạch</h1>
          <Tag tone="neutral">{activeGoals.length}/{maxSlots} mục tiêu</Tag>
        </div>

        {/* Subtabs */}
        <div className="mt-4 grid grid-cols-2 gap-1 rounded-full bg-[var(--bg-surface-muted)] p-1">
          <button
            type="button"
            onClick={() => navigate('PL.01a')}
            className={`t-label-control rounded-full py-2 transition-colors ${
              isActiveTab
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-card)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Đang làm ({activeGoals.length})
          </button>
          <button
            type="button"
            onClick={() => navigate('PL.01b')}
            className={`t-label-control rounded-full py-2 transition-colors ${
              !isActiveTab
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-card)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Kho 72 giờ ({vaultedGoals.length})
          </button>
        </div>

        {isActiveTab ? (
          activeGoals.length === 0 ? (
            <div className="mt-4 flex flex-1 flex-col items-center justify-center py-10 text-center">
              <div
                style={{
                  WebkitMaskImage:
                    'radial-gradient(ellipse 70% 66% at 50% 50%, black 52%, transparent 98%)',
                  maskImage:
                    'radial-gradient(ellipse 70% 66% at 50% 50%, black 52%, transparent 98%)',
                }}
                className="h-[168px] w-[224px] overflow-hidden"
              >
                <img
                  src="/assets/empty-notebook.webp"
                  alt="Chưa có mục tiêu"
                  className="h-full w-full object-cover"
                />
              </div>
              <h2 className="t-heading-2 mt-5 text-[var(--text-primary)]">
                Chưa có mục tiêu nào đang chạy
              </h2>
              <p className="t-body-sm mt-2 max-w-[300px] text-[var(--text-secondary)]">
                Không cần vội lấp đầy danh sách đâu. Khi nào nảy ra một ý định mới, hãy lọc nhẹ 10 giây trước khi bắt đầu nhé.
              </p>
              <div className="mt-6 w-full max-w-[300px]">
                <Button hierarchy="primary" fullWidth onClick={openNewFilter}>
                  + Lọc ý định đầu tiên
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-3.5">
              {/* Calm lavender pill Rest Day button — fixed Figma copy, ripple + quiet Toast_Undo */}
              <button
                type="button"
                onClick={handleRestDayTap}
                className="relative flex min-h-[44px] w-full items-center justify-center gap-1.5 overflow-hidden rounded-full border border-[var(--status-calm-border)] bg-[var(--status-calm-bg)] px-3 py-2.5 text-center text-[var(--status-calm-text)] transition-colors hover:opacity-95"
              >
                {rippleKey > 0 && (
                  <motion.span
                    key={rippleKey}
                    initial={{ scale: 0.2, opacity: 0.22 }}
                    animate={{ scale: 2.2, opacity: 0 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className="pointer-events-none absolute inset-0 m-auto h-24 w-24 rounded-full bg-[#5B46C6]"
                  />
                )}
                <IconSparkle size={14} className="relative z-10 shrink-0" />
                <span className="t-body-sm relative z-10 whitespace-nowrap font-semibold">
                  Hôm nay mình mệt — Chọn Ngày nghỉ hợp lệ
                </span>
              </button>

              {/* Accordion Goal Cards synced with Card_Goal_Accordion + PhaseNavRow */}
              {activeGoals.map((goal, idx) => {
                const isExpanded = expandedIds[goal.id] ?? idx === 0;
                const activePhase = getActivePhase(goal);
                const phaseSteps = activePhase.steps;
                const doneCount = phaseSteps.filter((s) => s.done).length;
                const totalMinutes = phaseSteps.reduce(
                  (sum, s) => sum + durationToMinutes(s.durationLabel),
                  0,
                );
                const previewSteps = pickAccordionPreviewSteps(phaseSteps);

                return (
                  <div
                    key={goal.id}
                    className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedIds((prev) => ({ ...prev, [goal.id]: !isExpanded }))
                      }
                      className="flex w-full items-start justify-between gap-3 text-left"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="t-title-card text-[var(--text-primary)]">{goal.title}</h3>
                        <span className="t-caption mt-2 inline-block rounded-full bg-[var(--bg-surface-muted)] px-3 py-1 text-[var(--text-secondary)]">
                          {goal.orientationTag} · {doneCount}/{phaseSteps.length} bước · {totalMinutes} phút
                        </span>
                      </div>
                      <motion.span
                        animate={{ rotate: isExpanded ? 0 : 180 }}
                        transition={MOTION_PRESETS.easeQuestion}
                        className="mt-1 shrink-0 text-[var(--text-secondary)]"
                      >
                        <IconChevronUp size={18} />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-3 space-y-2 border-t border-[var(--border-subtle)] pt-2">
                            {/* PhaseNavRow ("Đợt 1/3 · 3/4 bước" | "Xem lộ trình ›") */}
                            <div className="flex min-h-[44px] items-center justify-between gap-2">
                              <span className="t-caption text-[var(--text-secondary)]">
                                Đợt {activePhase.index}/3 · {doneCount}/{phaseSteps.length} bước
                              </span>
                              <button
                                type="button"
                                onClick={() => openGoalDetail(goal.id)}
                                className="t-label-control inline-flex min-h-[44px] items-center px-1 text-[var(--text-primary)] hover:opacity-75"
                              >
                                Xem lộ trình ›
                              </button>
                            </div>

                            {previewSteps.map((step) => (
                              <button
                                key={step.id}
                                type="button"
                                onClick={() => handleOuterStepToggle(goal.id, step.id)}
                                className="flex w-full items-start gap-2.5 py-1 text-left"
                              >
                                <span
                                  className={`mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border transition-colors ${
                                    step.done
                                      ? 'border-[var(--border-strong)] bg-[var(--action-primary-solid)] text-white'
                                      : 'border-[1.5px] border-[var(--border-control)]'
                                  }`}
                                >
                                  {step.done && <IconCheck size={12} />}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p
                                    className={`t-body transition-all duration-200 ${
                                      step.done
                                        ? 'text-[var(--text-disabled)] line-through'
                                        : 'text-[var(--text-primary)]'
                                    }`}
                                  >
                                    {step.title}
                                  </p>
                                  <p className="t-caption text-[var(--text-secondary)]">
                                    {step.durationLabel} · {step.scheduleLabel}
                                  </p>
                                </div>
                              </button>
                            ))}

                            <div className="mt-2 grid grid-cols-2 gap-2.5 border-t border-[var(--border-subtle)] pt-3.5">
                              <button
                                type="button"
                                onClick={() => moveGoalToVault72h(goal.id)}
                                className="t-label-control inline-flex h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--status-calm-bg)] px-3 text-[var(--status-calm-text)] transition-opacity hover:opacity-90"
                              >
                                <IconArchive size={15} />
                                <span>Cất Kho 72 giờ</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openAddStepForGoal(goal.id, 'PL.01a')}
                                className="t-label-control inline-flex h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] px-3 text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
                              >
                                <IconPlus size={15} />
                                <span>Thêm bước nhỏ</span>
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          /* PL.01b Vault 72h */
          <div className="mt-4 space-y-3.5">
            <p className="t-body-sm text-[var(--text-secondary)]">
              Nơi cất tạm ý định để hạ nhiệt. Sau 72 giờ, bạn hoàn toàn tự chọn đem ra làm hay buông nhẹ.
            </p>

            {vaultedGoals.length === 0 ? (
              <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-center shadow-[var(--shadow-card)]">
                <p className="t-body-sm text-[var(--text-secondary)]">
                  Kho 72 giờ đang trống. Những ý định mang tính FOMO sẽ nằm đây chờ bạn hạ nhiệt.
                </p>
              </div>
            ) : (
              vaultedGoals.map((goal) => {
                const { unlocked, remainingHours, badgeText } = formatRemaining72h(
                  goal.unlockAt,
                  effectiveNow,
                );
                return (
                  <div
                    key={goal.id}
                    className={`rounded-[var(--radius-card)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)] ${
                      unlocked
                        ? 'border-[1.5px] border-[#5E5B57]'
                        : 'border border-[var(--border-subtle)]'
                    }`}
                  >
                    <Tag tone={unlocked ? 'positive' : 'calm72h'}>
                      {unlocked ? <IconCheck size={13} /> : <IconSparkle size={13} />}
                      <span>{badgeText}</span>
                    </Tag>
                    <h3 className="t-title-card mt-2.5 text-[var(--text-primary)]">{goal.title}</h3>
                    <p className="t-body-sm mt-1 text-[var(--text-secondary)]">
                      {unlocked
                        ? 'Đã cất tạm cách đây 3 ngày · Không còn áp lực như lúc đầu?'
                        : `Cứ để yên đây thêm ${remainingHours} giờ rồi tính tiếp nhé.`}
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      <Button
                        hierarchy="secondary"
                        className="min-h-[46px] whitespace-nowrap px-3 text-[14px]"
                        onClick={() => releaseVaultedGoal(goal.id)}
                      >
                        Không muốn nữa
                      </Button>
                      {unlocked ? (
                        <Button
                          hierarchy="primary"
                          className="min-h-[46px] whitespace-nowrap px-3 text-[14px]"
                          onClick={() => restoreVaultedGoal(goal.id)}
                        >
                          Đem ra làm
                        </Button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="t-label-control inline-flex min-h-[46px] cursor-not-allowed items-center justify-center whitespace-nowrap rounded-full bg-[var(--action-surface-disabled)] px-3 text-[var(--text-secondary)] opacity-80"
                        >
                          Mở sau {remainingHours} giờ
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      <BottomNavV2
        activeTab="Plan"
        onSelectHome={() => navigate('HM.01')}
        onSelectPlan={() => navigate('PL.01a')}
        onNewFilter={openNewFilter}
      />
    </div>
  );
}
