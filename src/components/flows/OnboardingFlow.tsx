'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ARCHETYPES,
  ONBOARDING_QUESTIONS,
  ORIENTATION_SUGGESTIONS,
  type ArchetypeId,
} from '@/data/jomo-data';
import { MOTION_PRESETS } from '@/lib/motion';
import { useJomoStore } from '@/store/useJomoStore';
import { Button } from '@/components/ui/Button';
import { Chip, Tag } from '@/components/ui/ChipAndTag';
import { BottomSheet } from '@/components/ui/BottomSheet';
import {
  IconApple,
  IconArrowLeft,
  IconCheck,
  IconChevronUp,
  IconGoogle,
  IconInfo,
  IconSparkle,
} from '@/components/ui/Icons';

const EDGE_FLOATING_CARDS: Array<{
  id: ArchetypeId;
  src: string;
  className: string;
  delay: number;
  yRange: number;
}> = [
  {
    id: 'A',
    src: '/assets/mascot-a-portrait.webp',
    className: '-left-7 top-12 h-[132px] w-[86px] -rotate-[8deg]',
    delay: 0,
    yRange: 4,
  },
  {
    id: 'B',
    src: '/assets/mascot-b-portrait.webp',
    className: '-right-6 top-24 h-[144px] w-[92px] rotate-[8deg]',
    delay: 1.4,
    yRange: -4,
  },
  {
    id: 'C',
    src: '/assets/mascot-c-portrait.webp',
    className: '-left-7 bottom-[33%] h-[136px] w-[88px] rotate-[6deg]',
    delay: 2.8,
    yRange: 4,
  },
  {
    id: 'D',
    src: '/assets/mascot-d-portrait.webp',
    className: '-right-6 bottom-[23%] h-[136px] w-[88px] -rotate-[7deg]',
    delay: 4.0,
    yRange: -4,
  },
];

const OB06_TIME_GRID = [
  '19:00',
  '20:00',
  '20:30',
  '21:00',
  '21:30',
  '22:00',
  '22:30',
  '23:00',
];

export function OnboardingFlow() {
  const screen = useJomoStore((s) => s.screen);
  const profile = useJomoStore((s) => s.profile);
  const obQuestionIdx = useJomoStore((s) => s.obQuestionIdx);
  const obAnswers = useJomoStore((s) => s.obAnswers);
  const obOrientations = useJomoStore((s) => s.obOrientations);
  const obCustomOrientations = useJomoStore((s) => s.obCustomOrientations);
  const ob03EditOnly = useJomoStore((s) => s.ob03EditOnly);
  const ob06EditOnly = useJomoStore((s) => s.ob06EditOnly);
  const computedBorderline = useJomoStore((s) => s.computedBorderline);
  const computedHighPace = useJomoStore((s) => s.computedHighPace);

  const navigate = useJomoStore((s) => s.navigate);
  const openOverlay = useJomoStore((s) => s.openOverlay);
  const startOnboarding = useJomoStore((s) => s.startOnboarding);
  const answerQuestion = useJomoStore((s) => s.answerQuestion);
  const setObQuestionIdx = useJomoStore((s) => s.setObQuestionIdx);
  const toggleOrientation = useJomoStore((s) => s.toggleOrientation);
  const addCustomOrientation = useJomoStore((s) => s.addCustomOrientation);
  const finalizeOnboardingAnalysis = useJomoStore((s) => s.finalizeOnboardingAnalysis);
  const setReminder = useJomoStore((s) => s.setReminder);
  const saveOrientationsFromProfile = useJomoStore((s) => s.saveOrientationsFromProfile);

  const [shakeChip, setShakeChip] = useState<string | null>(null);
  const [limitNotice, setLimitNotice] = useState(false);
  const [addingCustom, setAddingCustom] = useState(false);
  const [customDraft, setCustomDraft] = useState('');
  const [customTimeMode, setCustomTimeMode] = useState(false);
  const [selectedTime, setSelectedTime] = useState(profile?.reminderTime || '21:30');

  useEffect(() => {
    if (screen !== 'OB.04') return;
    const t = setTimeout(() => {
      navigate('OB.05a');
    }, 1200);
    return () => clearTimeout(t);
  }, [screen, navigate]);

  useEffect(() => {
    if (profile?.reminderTime) {
      setSelectedTime(profile.reminderTime);
    }
  }, [profile?.reminderTime]);

  const activeArchetype = ARCHETYPES[profile?.archetype || 'B'];

  if (screen === 'OB.01') {
    return (
      <div className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[var(--bg-canvas)] px-6 pb-[calc(28px+env(safe-area-inset-bottom))] pt-[calc(18px+env(safe-area-inset-top))]">
        {/* Edge-bleeding floating pastel portrait cards matching Figma OB.01 */}
        {EDGE_FLOATING_CARDS.map((card) => (
          <motion.div
            key={card.id}
            animate={{ y: [0, card.yRange, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: card.delay }}
            className={`pointer-events-none absolute overflow-hidden rounded-[20px] border border-white/70 shadow-[var(--shadow-card)] ${card.className}`}
          >
            <img
              src={card.src}
              alt={`Nhóm ${card.id}`}
              className="h-full w-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-[#FBFBFA]/20" />
          </motion.div>
        ))}

        <div className="h-6" />

        <div className="relative z-10 my-auto px-4 text-center">
          <h1 className="t-display-1 text-[28px] leading-[36px] text-[var(--text-primary)]">
            Bạn đang cần gì
            <br />
            nhất lúc này?
          </h1>
        </div>

        <div className="relative z-10 space-y-5 text-center">
          <div className="mx-auto flex max-w-[270px] items-start gap-2 text-left text-[var(--text-secondary)]">
            <IconInfo size={16} className="mt-0.5 shrink-0" />
            <p className="t-body-sm">
              Không gian sắp xếp nhịp sống, không thay thế trị liệu tâm lý.
            </p>
          </div>

          <div className="flex justify-center">
            <Button hierarchy="primary" className="min-w-[184px] px-10" onClick={startOnboarding}>
              Khám phá
            </Button>
          </div>

          <div className="t-body-sm text-[var(--text-secondary)]">
            Đã có tài khoản?{' '}
            <button
              type="button"
              onClick={() => openOverlay('OB.07b')}
              className="font-semibold text-[var(--text-primary)] underline underline-offset-4"
            >
              Đăng nhập
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'OB.02') {
    const q = ONBOARDING_QUESTIONS[obQuestionIdx] || ONBOARDING_QUESTIONS[0];
    const currentAnswer = obAnswers[q.id];
    const progressPct = Math.round(((obQuestionIdx + 1) / 10) * 100);

    return (
      <div className="flex h-[100dvh] flex-col overflow-hidden bg-[var(--bg-canvas)] px-5 pb-[calc(18px+env(safe-area-inset-bottom))] pt-[calc(14px+env(safe-area-inset-top))]">
        <div className="flex shrink-0 items-center justify-between gap-3">
          <Button
            hierarchy="icon_circle"
            ariaLabel="Quay lại"
            onClick={() => {
              if (obQuestionIdx === 0) navigate('OB.01');
              else setObQuestionIdx(obQuestionIdx - 1);
            }}
          >
            <IconArrowLeft size={18} />
          </Button>
          <div className="h-1 w-[148px] overflow-hidden rounded-full bg-[var(--border-subtle)]">
            <motion.div
              animate={{ width: `${progressPct}%` }}
              transition={MOTION_PRESETS.easeQuestion}
              className="h-full rounded-full bg-[var(--action-primary-solid)]"
            />
          </div>
          <span className="w-[44px]" />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={q.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={MOTION_PRESETS.easeQuestion}
            className="mt-4 flex min-h-0 flex-1 flex-col"
          >
            <span className="t-caption shrink-0 text-[var(--text-secondary)]">{q.stageTag}</span>
            <h2 className="t-display-1 shrink-0 mt-1.5 text-[19px] leading-[27px] text-[var(--text-primary)]">{q.prompt}</h2>

            <div className="no-scrollbar mt-4 min-h-0 flex-1 space-y-2.5 overflow-y-auto pb-2 pr-0.5">
              {q.options.map((opt, idx) => {
                const isSelected = currentAnswer?.key === opt.key;
                return (
                  <motion.button
                    key={opt.key}
                    type="button"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.035, duration: 0.2 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={() => answerQuestion(q.id, opt.key, opt.score)}
                    className={`flex w-full items-center justify-between gap-3.5 rounded-[20px] border px-4 py-3.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-control)]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="t-label-control block text-[15px] text-[var(--text-primary)]">
                        {opt.title}
                      </span>
                      <span className="t-body-sm mt-0.5 block text-[var(--text-secondary)]">
                        {opt.subtitle}
                      </span>
                    </div>
                    <span
                      className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? 'border-[var(--border-strong)] bg-[var(--action-primary-solid)] text-white'
                          : 'border-[1.5px] border-[var(--border-control)] bg-transparent'
                      }`}
                    >
                      {isSelected && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <motion.path
                            d="M20 6 9 17l-5-5"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.22 }}
                          />
                        </svg>
                      )}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="shrink-0 bg-[var(--bg-canvas)] pt-3">
          <Button
            hierarchy="primary"
            fullWidth
            disabled={!currentAnswer}
            onClick={() => {
              if (obQuestionIdx < 9) setObQuestionIdx(obQuestionIdx + 1);
              else navigate('OB.03');
            }}
          >
            Tiếp tục
          </Button>
        </div>
      </div>
    );
  }

  if (screen === 'OB.03') {
    const allChips = [...ORIENTATION_SUGGESTIONS, ...obCustomOrientations];

    const handleChipTap = (label: string) => {
      const res = toggleOrientation(label);
      if (res === 'limit') {
        setLimitNotice(true);
        setShakeChip(label);
        setTimeout(() => setShakeChip(null), 260);
      } else {
        setLimitNotice(false);
      }
    };

    const handleAddCustom = () => {
      const res = addCustomOrientation(customDraft);
      if (res === 'limit') {
        setLimitNotice(true);
      } else if (res === 'added') {
        setLimitNotice(false);
        setCustomDraft('');
        setAddingCustom(false);
      }
    };

    return (
      <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-canvas)] px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-[calc(14px+env(safe-area-inset-top))]">
        <div className="flex items-center justify-between gap-3">
          <Button
            hierarchy="icon_circle"
            ariaLabel="Quay lại"
            onClick={() => (ob03EditOnly ? navigate('PR.01') : navigate('OB.02'))}
          >
            <IconArrowLeft size={18} />
          </Button>
          {!ob03EditOnly ? (
            <div className="h-1 w-[148px] overflow-hidden rounded-full bg-[var(--border-subtle)]">
              <div className="h-full w-[92%] rounded-full bg-[var(--action-primary-solid)]" />
            </div>
          ) : (
            <span className="t-label-control text-[var(--text-secondary)]">Chỉnh sửa định hướng</span>
          )}
          <span className="w-[44px]" />
        </div>

        <div className="mt-6 flex-1">
          <span className="t-caption text-[var(--text-secondary)]">CHẶNG 3 · CHỐT 3 ĐỊNH HƯỚNG</span>
          <h1 className="t-display-1 mt-1.5 text-[var(--text-primary)]">
            Lúc này, 3 điều nào quan trọng nhất với bạn?
          </h1>
          <p className="t-body-sm mt-2 text-[var(--text-secondary)]">
            Chọn đúng 3 thẻ làm điểm neo cho riêng bạn. Bạn có thể đổi bất cứ lúc nào.
          </p>

          <p className="t-label-control mt-4 text-[var(--text-primary)]">
            Đã chọn {obOrientations.length}/3
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {allChips.map((chipLabel) => {
              const selected = obOrientations.includes(chipLabel);
              const isShaking = shakeChip === chipLabel;
              return (
                <motion.div
                  key={chipLabel}
                  animate={isShaking ? { x: [0, -3, 3, 0] } : { x: 0 }}
                  transition={{ duration: 0.22 }}
                >
                  <Chip
                    selected={selected}
                    onClick={() => handleChipTap(chipLabel)}
                    className="min-h-[42px]! whitespace-nowrap px-3! py-2! text-[13px]!"
                  >
                    {chipLabel}
                  </Chip>
                </motion.div>
              );
            })}

            {!addingCustom && (
              <Chip
                dashed
                onClick={() => setAddingCustom(true)}
                className="min-h-[42px]! whitespace-nowrap px-3.5! py-2! text-[13px]!"
              >
                + Tự thêm
              </Chip>
            )}
          </div>

          {addingCustom && (
            <div className="mt-3 flex items-center gap-2">
              <input
                type="text"
                data-clarity-unmask="true"
                maxLength={24}
                value={customDraft}
                onChange={(e) => setCustomDraft(e.target.value)}
                placeholder="Tối đa 24 ký tự..."
                className="t-input h-[44px] flex-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-[var(--text-primary)] outline-none"
              />
              <Button hierarchy="primary" className="min-h-[44px] px-4" onClick={handleAddCustom}>
                Thêm
              </Button>
            </div>
          )}
        </div>

        <div className="mt-6 space-y-3 pt-2">
          <AnimatePresence>
            {limitNotice && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24 }}
                className="overflow-hidden"
              >
                <div className="t-body-sm flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--status-calm-border)] bg-[var(--status-calm-bg)] px-3.5 py-3 text-[var(--status-calm-text)]">
                  <IconInfo size={18} className="mt-0.5 shrink-0" />
                  <span>
                    Bạn đã chọn đủ 3 ưu tiên rồi. Bỏ chọn 1 thẻ để thay bằng thẻ này nhé.
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <Button
            hierarchy="primary"
            fullWidth
            disabled={obOrientations.length < 3}
            onClick={() => {
              if (ob03EditOnly) saveOrientationsFromProfile();
              else finalizeOnboardingAnalysis();
            }}
          >
            {ob03EditOnly ? 'Lưu 3 định hướng' : 'Xem kết quả của mình'}
          </Button>
        </div>
      </div>
    );
  }

  if (screen === 'OB.04') {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[var(--bg-canvas)] px-6 text-center">
        <div className="relative flex h-[84px] w-[84px] items-center justify-center">
          <motion.div
            animate={{ scale: [0.95, 1.08, 0.95], opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 rounded-full bg-[var(--status-calm-bg)]"
          />
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
            className="relative flex h-[62px] w-[62px] items-center justify-center rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            <IconSparkle size={22} />
          </motion.div>
        </div>

        <h2 className="t-display-1 mt-6 text-[var(--text-primary)]">
          Đang tổng hợp kiểu
          <br />
          mục tiêu của bạn...
        </h2>
        <p className="t-body mt-2 text-[var(--text-secondary)]">Sắp xong rồi, chờ mình một chút nhé</p>
      </div>
    );
  }

  if (screen === 'OB.05a') {
    return (
      <motion.div
        onPanEnd={(_, info) => {
          if (info.offset.y < -45) navigate('OB.05b');
        }}
        className="relative flex min-h-[100dvh] touch-pan-x flex-col justify-end overflow-hidden bg-[var(--bg-canvas)]"
      >
        <motion.div
          layoutId="hero-card"
          transition={MOTION_PRESETS.springHeroMorph}
          className="absolute inset-0"
        >
          <img
            src={activeArchetype.portraitSrc}
            alt={activeArchetype.name}
            className="h-full w-full object-cover object-[50%_22%]"
          />
          <div
            style={{ background: 'var(--grad-hero-fade-top)' }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[64px]"
          />
          <div
            style={{ background: 'var(--grad-hero-fade-bottom)' }}
            className="absolute inset-x-0 bottom-0 h-[260px]"
          />
        </motion.div>

        <div className="relative z-10 flex items-end justify-between gap-4 px-5 pb-[calc(32px+env(safe-area-inset-bottom))]">
          <div>
            <span className="t-caption block tracking-wide text-[var(--text-secondary)]">
              KIỂU HÀNH TRÌNH HIỆN TẠI
            </span>
            <h1 className="t-display-1 mt-1 text-[var(--text-primary)]">{activeArchetype.name}</h1>
          </div>

          <motion.button
            type="button"
            aria-label="Xem chi tiết nhóm"
            whileTap={{ scale: 0.94 }}
            transition={MOTION_PRESETS.springTactile}
            onClick={() => navigate('OB.05b')}
            style={{
              background: 'var(--grad-primary-cta)',
              boxShadow: 'var(--shadow-cta)',
            }}
            className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full text-white"
          >
            <IconChevronUp size={20} />
          </motion.button>
        </div>
      </motion.div>
    );
  }

  if (screen === 'OB.05b') {
    const userOrientations = profile?.orientations || [
      obOrientations[0] || 'Bình an & bớt áp lực',
      obOrientations[1] || 'Tự chủ tài chính',
      obOrientations[2] || 'Học kỹ năng mới',
    ];

    return (
      <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-canvas)] pb-[calc(24px+env(safe-area-inset-bottom))]">
        {/* Edge-bleeding hero seamlessly fading into canvas (matching Figma OB.05b) */}
        <motion.div
          layoutId="hero-card"
          transition={MOTION_PRESETS.springHeroMorph}
          onPanEnd={(_, info) => {
            if (info.offset.y > 60) navigate('OB.05a');
          }}
          className="relative h-[248px] w-full overflow-hidden"
        >
          <img
            src={activeArchetype.portraitSrc}
            alt={activeArchetype.name}
            className="h-full w-full object-cover object-[50%_42%]"
          />
          <div
            style={{ background: 'var(--grad-hero-fade-top)' }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[56px]"
          />
          <div
            style={{ background: 'var(--grad-hero-fade-bottom)' }}
            className="absolute inset-x-0 bottom-0 h-[108px]"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={MOTION_PRESETS.easeCalm}
          className="-mt-3 relative z-10 flex-1 px-5"
        >
          <span className="t-caption block tracking-wide text-[var(--text-secondary)]">
            KIỂU HÀNH TRÌNH HIỆN TẠI
          </span>
          <h1 className="t-display-1 mt-1 text-[var(--text-primary)]">{activeArchetype.name}</h1>
          <p className="t-body mt-2 text-[var(--text-secondary)]">
            {activeArchetype.ob05bDescription}
          </p>

          {(computedBorderline || computedHighPace) && (
            <div className="t-body-sm mt-3 rounded-[var(--radius-md)] border border-[var(--status-calm-border)] bg-[var(--status-calm-bg)] px-3.5 py-2.5 text-[var(--status-calm-text)]">
              {computedHighPace
                ? 'Nhịp chạy của bạn hiện khá cao — nhớ chừa khoảng nghỉ giữa tuần nhé.'
                : 'Kết quả đang ở vùng giao thoa — bạn có thể chạm Điều chỉnh nếu thấy nhóm khác hợp hơn.'}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {userOrientations.map((ori) => (
              <Tag key={ori} tone="neutral">
                {ori}
              </Tag>
            ))}
          </div>

          <p className="t-caption mt-5 text-[var(--text-secondary)]">
            Mình sẽ đồng hành cùng bạn bằng
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2.5">
            {activeArchetype.metrics.map((m) => (
              <div
                key={m.label}
                className="flex min-h-[68px] flex-col items-center justify-center rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-3 text-center shadow-[var(--shadow-card)]"
              >
                <span className="t-metric-sm text-[var(--text-primary)]">{m.value}</span>
                <span className="t-caption mt-0.5 text-[var(--text-secondary)]">{m.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="mt-6 space-y-4 px-5 pt-2">
          <div className="t-body-sm text-center text-[var(--text-secondary)]">
            Thấy trạng thái khác sát hơn?{' '}
            <button
              type="button"
              onClick={() => openOverlay('PP.01')}
              className="font-semibold text-[var(--text-primary)] underline underline-offset-4"
            >
              Điều chỉnh
            </button>
          </div>

          <Button hierarchy="primary" fullWidth onClick={() => navigate('OB.06')}>
            Tiếp tục
          </Button>
        </div>
      </div>
    );
  }

  if (screen === 'OB.06') {
    const saveTimeAndGo = () => {
      setReminder(selectedTime, true);
      if (ob06EditOnly) {
        useJomoStore.setState({ ob06EditOnly: false });
        navigate('PR.01');
      } else {
        openOverlay('OB.07');
      }
    };

    return (
      <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-canvas)] px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-[calc(14px+env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <Button
            hierarchy="icon_circle"
            ariaLabel="Quay lại"
            onClick={() => navigate(ob06EditOnly ? 'PR.01' : 'OB.05b')}
          >
            <IconArrowLeft size={18} />
          </Button>
          {!ob06EditOnly && (
            <Button
              hierarchy="ghost"
              onClick={() => {
                setReminder(selectedTime, false);
                openOverlay('OB.07');
              }}
            >
              Bỏ qua
            </Button>
          )}
        </div>

        <div className="mt-5 flex-1">
          <h1 className="t-display-1 text-[var(--text-primary)]">
            Bạn thường lướt điện thoại để thư giãn vào lúc nào?
          </h1>
          <p className="t-body mt-1.5 text-[var(--text-secondary)]">Mình nhắc nhẹ vào lúc đó nhé.</p>

          {/* Clean white iOS notification preview card labeled JOMO (matches Figma OB.06) */}
          <div className="mt-5 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-[7px] bg-[#EFE5D1] text-[var(--text-primary)]">
                  <IconSparkle size={13} />
                </span>
                <span className="t-caption font-semibold tracking-wide text-[var(--text-secondary)]">
                  LẬP KẾ HOẠCH NHẸ
                </span>
              </div>
              <span className="t-caption text-[var(--text-secondary)]">{selectedTime}</span>
            </div>
            <p className="t-body-sm mt-2.5 text-[var(--text-primary)]">
              Hôm nay bạn thấy thế nào? Dành 1 phút giữ nhịp nhẹ trước khi nghỉ ngơi nhé.
            </p>
          </div>

          <p className="t-label-control mt-6 text-[var(--text-primary)]">Chọn khung giờ gợi ý</p>
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {OB06_TIME_GRID.map((t) => (
              <Chip
                key={t}
                fullWidth
                selected={!customTimeMode && selectedTime === t}
                onClick={() => {
                  setCustomTimeMode(false);
                  setSelectedTime(t);
                }}
              >
                {t}
              </Chip>
            ))}
            <Chip fullWidth dashed={!customTimeMode} selected={customTimeMode} onClick={() => setCustomTimeMode(true)}>
              Tự chọn
            </Chip>
          </div>

          {customTimeMode && (
            <div className="mt-3">
              <input
                type="time"
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value || '21:30')}
                className="t-input h-[48px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-[var(--text-primary)]"
              />
            </div>
          )}
        </div>

        <div className="mt-6 pt-2">
          <Button hierarchy="primary" fullWidth onClick={saveTimeAndGo}>
            {ob06EditOnly ? 'Lưu giờ nhắc' : 'Tiếp tục'}
          </Button>
        </div>
      </div>
    );
  }

  return null;
}

export function SharedOnboardingSheets() {
  const overlay = useJomoStore((s) => s.overlay);
  const profile = useJomoStore((s) => s.profile);
  const closeOverlay = useJomoStore((s) => s.closeOverlay);
  const changeArchetypeManual = useJomoStore((s) => s.changeArchetypeManual);
  const startOnboarding = useJomoStore((s) => s.startOnboarding);
  const finishOnboardingToHome = useJomoStore((s) => s.finishOnboardingToHome);
  const loadMinhAnhDemo = useJomoStore((s) => s.loadMinhAnhDemo);

  const [pendingGroup, setPendingGroup] = useState<ArchetypeId>(profile?.archetype || 'B');
  const activeArchetype = ARCHETYPES[profile?.archetype || 'B'];

  useEffect(() => {
    if (profile?.archetype) setPendingGroup(profile.archetype);
  }, [profile?.archetype, overlay]);

  return (
    <>
      <BottomSheet
        open={overlay === 'PP.01'}
        onClose={closeOverlay}
        title="Chọn trạng thái sát với bạn lúc này"
      >
        <div className="space-y-2.5 pt-1">
          {(['A', 'B', 'C', 'D'] as ArchetypeId[]).map((gid) => {
            const item = ARCHETYPES[gid];
            const selected = pendingGroup === gid;
            return (
              <button
                key={gid}
                type="button"
                onClick={() => setPendingGroup(gid)}
                className={`flex w-full items-center justify-between gap-3 rounded-[var(--radius-md)] border p-3.5 text-left transition-colors ${
                  selected
                    ? 'border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-control)]'
                }`}
              >
                <div>
                  <div className="t-title-card text-[var(--text-primary)]">
                    Nhóm {gid} · {item.name}
                  </div>
                  <div className="t-body-sm text-[var(--text-secondary)]">{item.pp01Subtitle}</div>
                </div>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    selected
                      ? 'border-[var(--border-strong)] bg-[var(--action-primary-solid)] text-white'
                      : 'border-[var(--border-control)]'
                  }`}
                >
                  {selected && <IconCheck size={12} />}
                </span>
              </button>
            );
          })}

          <div className="space-y-3 pt-3">
            <Button hierarchy="primary" fullWidth onClick={() => changeArchetypeManual(pendingGroup)}>
              Lưu thay đổi
            </Button>
            <div className="text-center">
              <button
                type="button"
                onClick={startOnboarding}
                className="t-label-control py-2 text-[var(--text-primary)] underline underline-offset-4 hover:opacity-80"
              >
                Làm lại bài test 10 câu
              </button>
            </div>
          </div>
        </div>
      </BottomSheet>

      <BottomSheet
        open={overlay === 'OB.07'}
        onClose={closeOverlay}
        title="Lưu lại hành trình của bạn"
      >
        <div className="space-y-3 pt-1">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <span className="t-label-control text-[var(--text-primary)]">
              Hồ sơ: {activeArchetype.name} · Nhắc {profile?.reminderTime || '21:30'}
            </span>
          </div>
          <p className="t-body-sm text-[var(--text-secondary)]">
            Đăng nhập 1 chạm để không mất dữ liệu khi đổi máy.
          </p>
          <div className="space-y-2.5 pt-1">
            <Button hierarchy="auth_google" fullWidth onClick={() => finishOnboardingToHome('google')}>
              <IconGoogle size={18} />
              Tiếp tục với Google
            </Button>
            <Button hierarchy="auth_apple" fullWidth onClick={() => finishOnboardingToHome('apple')}>
              <IconApple size={18} />
              Tiếp tục với Apple
            </Button>
            <Button hierarchy="ghost" fullWidth onClick={() => finishOnboardingToHome('guest')}>
              Tiếp tục không cần tài khoản
            </Button>
          </div>
        </div>
      </BottomSheet>

      <BottomSheet
        open={overlay === 'OB.07b'}
        onClose={closeOverlay}
        title="Chào mừng bạn quay lại"
        subtitle="Đăng nhập để khôi phục hồ sơ và kế hoạch cũ."
      >
        <div className="space-y-2.5 pt-2">
          <Button hierarchy="auth_google" fullWidth onClick={loadMinhAnhDemo}>
            <IconGoogle size={18} />
            Tiếp tục với Google
          </Button>
          <Button hierarchy="auth_apple" fullWidth onClick={loadMinhAnhDemo}>
            <IconApple size={18} />
            Tiếp tục với Apple
          </Button>
        </div>
      </BottomSheet>

      <BottomSheet
        open={overlay === 'OB.07c'}
        onClose={closeOverlay}
        title="Sao lưu hành trình của bạn"
        subtitle="Đăng nhập 1 chạm để không mất dữ liệu khi đổi máy."
      >
        <div className="space-y-2.5 pt-2">
          <Button hierarchy="auth_google" fullWidth onClick={closeOverlay}>
            <IconGoogle size={18} />
            Tiếp tục với Google
          </Button>
          <Button hierarchy="auth_apple" fullWidth onClick={closeOverlay}>
            <IconApple size={18} />
            Tiếp tục với Apple
          </Button>
          <Button hierarchy="ghost" fullWidth onClick={closeOverlay}>
            Để lúc khác
          </Button>
        </div>
      </BottomSheet>
    </>
  );
}
