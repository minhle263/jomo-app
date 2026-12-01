'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ARCHETYPES, ensureGoalPhases, getAllGoalSteps } from '@/data/jomo-data';
import { getCompletedPhasesCount, getMaxSlots, getMetricsHash } from '@/lib/rules';
import { muteClarityForDemo } from '@/lib/clarity';
import { useJomoStore } from '@/store/useJomoStore';
import { Button } from '@/components/ui/Button';
import { Tag } from '@/components/ui/ChipAndTag';
import { IconArrowLeft, IconChevronRight, IconGift, IconInfo, IconSparkle } from '@/components/ui/Icons';

const DEFAULT_REFLECT =
  'Bạn đã biết dừng lại đúng lúc trước những cơn cuốn theo và giữ được nhịp bước thật vững. Đi từng chặng vừa sức thế này là đủ tốt.';

export function ProfileFlow() {
  const profile = useJomoStore((s) => s.profile);
  const goals = useJomoStore((s) => s.goals);
  const cooledFomoCount = useJomoStore((s) => s.cooledFomoCount);
  const reflectCache = useJomoStore((s) => s.reflectCache);

  const navigate = useJomoStore((s) => s.navigate);
  const openOverlay = useJomoStore((s) => s.openOverlay);
  const openRewardsList = useJomoStore((s) => s.openRewardsList);
  const openEditOrientationsFromProfile = useJomoStore((s) => s.openEditOrientationsFromProfile);
  const openReminderFromProfile = useJomoStore((s) => s.openReminderFromProfile);
  const setReflectCache = useJomoStore((s) => s.setReflectCache);

  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [loadingReflect, setLoadingReflect] = useState(false);

  const archetype = profile?.archetype || 'B';
  const groupConfig = ARCHETYPES[archetype];
  const maxSlots = getMaxSlots(archetype);
  const completedSteps = goals.reduce((acc, g) => acc + getAllGoalSteps(g).filter((s) => s.done).length, 0);
  const completedGoalsCount = goals.filter((g) => g.status === 'completed').length;
  const activeGoalsCount = goals.filter((g) => g.status === 'active').length;
  const userOrientations = profile?.orientations || [
    'Bình an & bớt áp lực',
    'Tự chủ tài chính',
    'Học kỹ năng mới',
  ];

  const knownOrientations = new Set(userOrientations);
  const stepsByOrientation = userOrientations.map((ori) => ({
    label: ori,
    count: goals
      .filter((g) => g.orientationTag === ori)
      .reduce((acc, g) => acc + getAllGoalSteps(g).filter((s) => s.done).length, 0),
  }));
  const offTrackStepsCount = goals
    .filter((g) => !knownOrientations.has(g.orientationTag))
    .reduce((acc, g) => acc + getAllGoalSteps(g).filter((s) => s.done).length, 0);
  if (offTrackStepsCount > 0) {
    stepsByOrientation.push({
      label: 'Khám phá ngoài khung',
      count: offTrackStepsCount,
    });
  }
  const unlockedRewardsCount = goals.reduce(
    (acc, g) => acc + ensureGoalPhases(g).phases.filter((p) => p.unlockedReward).length,
    0,
  );

  const completedPhasesCount = getCompletedPhasesCount(goals);
  const metricsHash = getMetricsHash({ profile, goals, cooledFomoCount });
  const cachedReflect = reflectCache[metricsHash];

  useEffect(() => {
    if (cachedReflect) return;
    let cancelled = false;
    const controller = new AbortController();

    const loadReflect = async () => {
      setLoadingReflect(true);
      try {
        const res = await fetch('/api/ai/reflect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            archetype,
            orientations: userOrientations,
            completedSteps,
            activeGoals: activeGoalsCount,
            cooledFomoCount,
            completedPhasesCount,
          }),
        });
        const data = await res.json();
        if (!cancelled && data.summary) {
          setReflectCache(metricsHash, data.summary, data.source || 'fallback');
        }
      } catch {
        // Keep calm default text
      } finally {
        if (!cancelled) setLoadingReflect(false);
      }
    };

    void loadReflect();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [
    cachedReflect,
    metricsHash,
    archetype,
    userOrientations,
    completedSteps,
    activeGoalsCount,
    cooledFomoCount,
    completedPhasesCount,
    setReflectCache,
  ]);

  const startLongPress = () => {
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => {
      muteClarityForDemo();
      useJomoStore.getState().setDemoBadgeVisible(true);
      openOverlay('DEMO');
    }, 2000);
  };

  const cancelLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-canvas)] px-5 pb-[calc(96px+env(safe-area-inset-bottom))] pt-[calc(14px+env(safe-area-inset-top))]">
      {/* Header matching Figma pr01.png + hidden 2s long-press Demo entry on title */}
      <div className="flex items-center justify-between">
        <Button hierarchy="icon_circle" ariaLabel="Quay lại Trang chủ" onClick={() => navigate('HM.01')}>
          <IconArrowLeft size={18} />
        </Button>

        <span
          onPointerDown={startLongPress}
          onPointerUp={cancelLongPress}
          onPointerLeave={cancelLongPress}
          onPointerCancel={cancelLongPress}
          onContextMenu={(e) => e.preventDefault()}
          className="no-ios-callout t-title-card cursor-default select-none text-[var(--text-primary)]"
        >
          Hồ sơ &amp; Nhìn lại
        </span>

        <span className="w-[44px]" />
      </div>

      {/* Unified top Profile + 3 Orientations Card matching Figma pr01.png */}
      <div className="mt-5 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <img
              src={groupConfig.portraitSrc}
              alt={groupConfig.name}
              className="h-[52px] w-[52px] shrink-0 rounded-full border border-[var(--border-subtle)] object-cover object-top"
            />
            <div className="min-w-0">
              <h1 className="t-title-card text-[var(--text-primary)]">{profile?.name || 'Bạn'}</h1>
              <p className="t-body-sm mt-0.5 truncate text-[12.5px] text-[var(--text-secondary)]">
                {groupConfig.name} · Tối đa {maxSlots} việc
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => openOverlay('PP.01')}
            className="t-label-control shrink-0 rounded-full bg-[var(--bg-surface-muted)] px-3.5 py-1.5 text-[var(--text-primary)] hover:opacity-85"
          >
            Đổi
          </button>
        </div>

        <div className="my-4 h-[1px] bg-[var(--border-subtle)]" />

        <div className="flex items-center justify-between">
          <h2 className="t-label-control text-[var(--text-primary)]">3 định hướng của bạn</h2>
          <button
            type="button"
            onClick={openEditOrientationsFromProfile}
            className="t-label-control rounded-full bg-[var(--bg-surface-muted)] px-3.5 py-1.5 text-[var(--text-primary)] hover:opacity-85"
          >
            Sửa
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {userOrientations.map((ori) => (
            <Tag key={ori} tone="neutral">
              {ori}
            </Tag>
          ))}
        </div>
      </div>

      {/* Nhìn lại tháng này matching Figma pr01.png */}
      <div className="mt-6 space-y-3">
        <div>
          <h2 className="t-heading-2 text-[var(--text-primary)]">Nhìn lại tháng này</h2>
          <p className="t-body-sm text-[var(--text-secondary)]">Ghi nhận nhịp riêng, không so sánh</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-4 text-center shadow-[var(--shadow-card)]">
            <div className="t-metric-xl text-[var(--text-primary)]">{cooledFomoCount}</div>
            <div className="t-body-sm mt-1 text-[var(--text-secondary)]">Cơn FOMO đã hạ nhiệt</div>
          </div>
          <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-4 text-center shadow-[var(--shadow-card)]">
            <div className="t-metric-xl text-[var(--text-primary)]">{completedPhasesCount}</div>
            <div className="t-body-sm mt-1 text-[var(--text-secondary)]">Chặng đã hoàn thành</div>
          </div>
        </div>

        {/* Dedicated completed microsteps breakdown card */}
        <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between gap-2">
            <span className="t-title-card text-[var(--text-primary)]">Bước nhỏ đã hoàn thành</span>
            <Tag tone="warmSlot" className="whitespace-nowrap">
              {completedSteps} bước
            </Tag>
          </div>
          <div className="mt-3 space-y-2">
            {stepsByOrientation.map((row) => (
              <div key={row.label} className="flex items-center justify-between">
                <span className="t-body-sm text-[var(--text-secondary)]">{row.label}</span>
                <span className="t-label-control text-[var(--text-primary)]">{row.count} bước</span>
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
            <span className="t-body-sm font-medium text-[var(--text-primary)]">Mục tiêu đã cán đích</span>
            <span
              className={`t-caption rounded-full px-2.5 py-0.5 font-semibold tabular-nums ${
                completedGoalsCount > 0
                  ? 'bg-[var(--status-positive-bg)] text-[var(--status-positive-text)]'
                  : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]'
              }`}
            >
              {completedGoalsCount} mục tiêu
            </span>
          </div>
        </div>

        {/* Compact Companion Reflection Card */}
        <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]">
          <div className="mb-1.5 flex items-center gap-1.5 text-[var(--status-calm-text)]">
            <IconSparkle size={14} />
            <span className="t-caption font-semibold">Nhịp đồng hành từ JOMO</span>
          </div>
          {loadingReflect ? (
            <div className="space-y-1.5">
              <div className="h-3.5 w-full animate-pulse rounded-full bg-[var(--border-subtle)]" />
              <div className="h-3.5 w-4/5 animate-pulse rounded-full bg-[var(--border-subtle)]" />
            </div>
          ) : (
            <p className="t-body-sm text-[var(--text-primary)]">
              {cachedReflect?.summary || DEFAULT_REFLECT}
            </p>
          )}
        </div>
      </div>

      {/* Rewards Row right above Settings Card ("Phần thưởng đã nhận" + Honey-Gold Numeric Badge) */}
      <div className="mt-5 overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
        <button
          type="button"
          onClick={openRewardsList}
          className="flex h-[56px] w-full items-center justify-between px-4 text-left transition-colors hover:bg-[var(--bg-surface-muted)]"
        >
          <div className="flex items-center gap-2.5">
            <IconGift size={18} className="shrink-0 text-[#B45309]" />
            <span className="t-label-control text-[var(--text-primary)]">Phần thưởng đã nhận</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex h-[22px] min-w-[24px] items-center justify-center rounded-full bg-[#FEF3C7] px-2 text-[12px] font-semibold leading-none text-[#B45309] tabular-nums">
              {unlockedRewardsCount}
            </span>
            <IconChevronRight size={16} className="shrink-0 text-[var(--text-secondary)]" />
          </div>
        </button>
      </div>

      {/* Unified Settings Card */}
      <div className="mt-5 divide-y divide-[var(--border-subtle)] overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
        <button
          type="button"
          onClick={openReminderFromProfile}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[var(--bg-surface-muted)]"
        >
          <span className="t-label-control text-[var(--text-primary)]">Nhắc nhẹ buổi tối</span>
          <span className="t-body-sm text-[var(--text-secondary)]">
            {profile?.reminderEnabled ? profile.reminderTime : 'Đang tắt'} ›
          </span>
        </button>

        <button
          type="button"
          onClick={() => openOverlay('OB.07c')}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[var(--bg-surface-muted)]"
        >
          <span className="t-label-control text-[var(--text-primary)]">Sao lưu hành trình</span>
          <span className="t-body-sm text-[var(--text-secondary)]">Chưa đăng nhập ›</span>
        </button>
      </div>

      {/* Safety disclaimer footer matching Figma pr01.png */}
      <div className="mt-4 flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3.5 text-[var(--text-secondary)]">
        <IconInfo size={16} className="mt-0.5 shrink-0" />
        <p className="t-body-sm">
          Không gian hỗ trợ sắp xếp mục tiêu và giảm áp lực thường ngày, không thay thế tham vấn hay trị liệu tâm lý chuyên sâu.
        </p>
      </div>
    </div>
  );
}
