'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ARCHETYPES,
  ORIENTATION_CHIPS_DICT,
  ORIENTATION_SUGGESTIONS,
  buildSmartMicrostepsFallback,
  getActivePhaseSteps,
  matchGoalToOrientationsLocal,
  normalizeVietnameseMatch,
  pickOrientationQuickChips,
  stripBannedCopy,
  type DurationLabel,
  type OrientationQuickChip,
} from '@/data/jomo-data';
import { evaluateFomoFilter, getMaxSlots, getSlider1Meta, getSlider2Meta } from '@/lib/rules';
import { trackClarityEvent } from '@/lib/clarity';
import { MOTION_PRESETS } from '@/lib/motion';
import { useJomoStore } from '@/store/useJomoStore';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Chip, Tag } from '@/components/ui/ChipAndTag';
import { FilterSlider5Step } from '@/components/ui/FilterSlider5Step';
import {
  IconArrowLeft,
  IconCheck,
  IconClose,
  IconEdit,
  IconInfo,
  IconSparkle,
} from '@/components/ui/Icons';

const DURATION_OPTIONS: DurationLabel[] = ['5 phút', '10–15 phút', '20 phút'];
const SCHEDULE_OPTIONS = ['Trưa mai 12:30', 'Tối mai', 'Cuối tuần'];

const STATIC_REFRAME: Record<'FL.03b' | 'FL.03c', string> = {
  'FL.03b':
    'Lúc đang thấy áp lực hoặc lịch dày, mình dễ ôm thêm việc vì sợ tụt lại. Sau 72 giờ mở ra làm tiếp vẫn chưa muộn.',
  'FL.03c':
    'Ý định này đáng thử, nhưng ôm thêm lúc đã đầy lịch dễ làm bạn đuối. Chọn 1 việc cất tạm xuống Kho 72 giờ nhé.',
};

export function FilterFlow() {
  const screen = useJomoStore((s) => s.screen);
  const profile = useJomoStore((s) => s.profile);
  const obCustomOrientations = useJomoStore((s) => s.obCustomOrientations);
  const goals = useJomoStore((s) => s.goals);
  const filterDraft = useJomoStore((s) => s.filterDraft);
  const reframePrefetch = useJomoStore((s) => s.reframePrefetch);

  const navigate = useJomoStore((s) => s.navigate);
  const goBack = useJomoStore((s) => s.goBack);
  const openOverlay = useJomoStore((s) => s.openOverlay);
  const setFilterIntention = useJomoStore((s) => s.setFilterIntention);
  const setFilterDetectedOrientation = useJomoStore((s) => s.setFilterDetectedOrientation);
  const setFilterSliders = useJomoStore((s) => s.setFilterSliders);
  const confirmFilterSliders = useJomoStore((s) => s.confirmFilterSliders);
  const setReframePrefetch = useJomoStore((s) => s.setReframePrefetch);
  const selectSwapTarget = useJomoStore((s) => s.selectSwapTarget);
  const vaultCurrentDraftGoal = useJomoStore((s) => s.vaultCurrentDraftGoal);
  const saveMicrostepAndGoal = useJomoStore((s) => s.saveMicrostepAndGoal);
  const updateProfileOrientations = useJomoStore((s) => s.updateProfileOrientations);

  const archetype = profile?.archetype || 'B';
  const groupConfig = ARCHETYPES[archetype];
  const maxSlots = getMaxSlots(archetype);
  const activeGoals = goals.filter((g) => g.status === 'active');

  // FL.01 quick-chip & alignment states
  const [selectedQuickCat, setSelectedQuickCat] = useState<string | null>(null);
  const [selectedQuickOri, setSelectedQuickOri] = useState<string | null>(null);
  const [quickIdeas, setQuickIdeas] = useState<string[]>([]);
  const [quickIdeasLoading, setQuickIdeasLoading] = useState(false);
  const [customChipsMap, setCustomChipsMap] = useState<Record<string, string[]>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem('jomo_chips_v1');
      return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
    } catch {
      return {};
    }
  });
  const [alignmentChecking, setAlignmentChecking] = useState(false);
  const [offTrackPrompt, setOffTrackPrompt] = useState<{ reason: string } | null>(null);
  const quickAbortRef = useRef<AbortController | null>(null);
  const previousQuickIdeasRef = useRef<Record<string, string[]>>({});
  const fl01OffTrackConfirmedRef = useRef(false);
  const fl01SkipNextDebounceRef = useRef(false);

  // FL.04 local states
  const [aiLoading, setAiLoading] = useState(false);
  const [aiOptionsByDuration, setAiOptionsByDuration] = useState<Record<DurationLabel, string>>(() =>
    buildSmartMicrostepsFallback(filterDraft.intention),
  );
  const [stepText, setStepText] = useState(
    () => buildSmartMicrostepsFallback(filterDraft.intention)[groupConfig.defaultDuration],
  );
  const [selectedDuration, setSelectedDuration] = useState<DurationLabel>(groupConfig.defaultDuration);
  const [selectedSchedule, setSelectedSchedule] = useState<string>('Trưa mai 12:30');
  const [customScheduleMode, setCustomScheduleMode] = useState(false);
  const [customScheduleInput, setCustomScheduleInput] = useState('Sáng thứ 7');
  const [selectedOrientation, setSelectedOrientation] = useState<string>(
    profile?.orientations[0] || 'Học kỹ năng mới',
  );
  const [alignment, setAlignment] = useState<'matched' | 'off_track'>('matched');
  const [suggestedNewPriority, setSuggestedNewPriority] = useState<string | null>(null);
  const [editPrioritiesOpen, setEditPrioritiesOpen] = useState(false);
  const [draftOrientations, setDraftOrientations] = useState<string[]>([]);
  const [draftExtraChips, setDraftExtraChips] = useState<string[]>([]);
  const [draftLimitNotice, setDraftLimitNotice] = useState(false);
  const [shakePriorityChip, setShakePriorityChip] = useState<string | null>(null);
  const [addingCustomPriority, setAddingCustomPriority] = useState(false);
  const [customPriorityDraft, setCustomPriorityDraft] = useState('');
  const [isUserEdited, setIsUserEdited] = useState(false);
  const [suggestionVersion, setSuggestionVersion] = useState(0);
  const isUserEditedRef = useRef(false);
  const selectedDurationRef = useRef<DurationLabel>(groupConfig.defaultDuration);
  const previousSuggestionsRef = useRef<{ goalTitle: string; titles: string[] }>({
    goalTitle: '',
    titles: [],
  });

  useEffect(() => {
    selectedDurationRef.current = selectedDuration;
  }, [selectedDuration]);

  useEffect(() => {
    if (screen !== 'FL.01') return;
    const currentOrientations = profile?.orientations || [];
    const normDictKeys = new Set(
      Object.keys(ORIENTATION_CHIPS_DICT).map((k) => normalizeVietnameseMatch(k)),
    );

    const missingCustom = currentOrientations.filter((ori) => {
      const norm = normalizeVietnameseMatch(ori);
      return !normDictKeys.has(norm) && !customChipsMap[ori] && !customChipsMap[norm];
    });
    if (missingCustom.length === 0) return;

    let cancelled = false;
    missingCustom.forEach((ori) => {
      void fetch('/api/ai/orientation-chips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orientation: ori, archetype }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (cancelled || !Array.isArray(data?.chips) || data.chips.length === 0) return;
          setCustomChipsMap((prev) => {
            const next = { ...prev, [ori]: data.chips.slice(0, 3) };
            try {
              window.localStorage.setItem('jomo_chips_v1', JSON.stringify(next));
            } catch {
              // ignore storage quota
            }
            return next;
          });
        })
        .catch(() => {
          // keep deterministic fallback chips seamlessly
        });
    });

    return () => {
      cancelled = true;
    };
  }, [screen, profile?.orientations, archetype, customChipsMap]);

  useEffect(() => {
    if (screen !== 'FL.01') return;
    if (fl01SkipNextDebounceRef.current) {
      fl01SkipNextDebounceRef.current = false;
      return;
    }
    const text = filterDraft.intention.trim();
    if (text.length < 4) return;
    const userOrientations = profile?.orientations || [];
    const timer = setTimeout(() => {
      const localMatch = matchGoalToOrientationsLocal(text, userOrientations);
      if (localMatch.confidence === 'high' && localMatch.matchedOrientation) {
        setFilterDetectedOrientation(localMatch.matchedOrientation);
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [screen, filterDraft.intention, profile?.orientations, setFilterDetectedOrientation]);

  useEffect(() => {
    if (screen !== 'FL.04') return;
    isUserEditedRef.current = false;
    setIsUserEdited(false);
    setSelectedDuration(groupConfig.defaultDuration);
    selectedDurationRef.current = groupConfig.defaultDuration;
    setEditPrioritiesOpen(false);
    if (!filterDraft.addStepForGoalId) {
      const preDetected = filterDraft.detectedOrientation;
      const currentOris: readonly string[] = useJomoStore.getState().profile?.orientations || [];
      if (preDetected && currentOris.includes(preDetected)) {
        setAlignment('matched');
        setSuggestedNewPriority(null);
        setSelectedOrientation(preDetected);
      } else if (fl01OffTrackConfirmedRef.current) {
        setAlignment('off_track');
        setSuggestedNewPriority(null);
        setSelectedOrientation('');
      } else {
        setAlignment('matched');
        setSuggestedNewPriority(null);
        setSelectedOrientation(currentOris[0] || 'Học kỹ năng mới');
      }
    }
  }, [
    screen,
    filterDraft.intention,
    filterDraft.addStepForGoalId,
    filterDraft.detectedOrientation,
    groupConfig.defaultDuration,
  ]);

  useEffect(() => {
    if (screen !== 'FL.03b' && screen !== 'FL.03c') return;
    if (reframePrefetch.status !== 'loading') return;

    const timer = setTimeout(() => {
      const current = useJomoStore.getState().reframePrefetch;
      if (current.status === 'loading') {
        setReframePrefetch({
          status: 'fallback',
          message: STATIC_REFRAME[screen],
        });
        trackClarityEvent('ai_fallback_triggered', { route: 'reframe' });
      }
    }, 5500);

    return () => clearTimeout(timer);
  }, [screen, reframePrefetch.status, setReframePrefetch]);

  useEffect(() => {
    if (screen !== 'FL.04') return;
    let cancelled = false;
    const controller = new AbortController();

    const targetGoal = filterDraft.addStepForGoalId
      ? goals.find((g) => g.id === filterDraft.addStepForGoalId)
      : null;

    const currentGoalTitle = (targetGoal?.title || filterDraft.intention).trim();
    const goalFallback = buildSmartMicrostepsFallback(currentGoalTitle);

    if (previousSuggestionsRef.current.goalTitle !== currentGoalTitle) {
      previousSuggestionsRef.current = { goalTitle: currentGoalTitle, titles: [] };
      setSuggestionVersion(0);
    }

    if (!isUserEditedRef.current) {
      setAiOptionsByDuration(goalFallback);
      setStepText(goalFallback[selectedDurationRef.current]);
    }

    if (targetGoal) {
      setSelectedOrientation(targetGoal.orientationTag);
    }

    const fetchSuggestions = async () => {
      setAiLoading(true);
      try {
        const res = await fetch('/api/ai/microsteps', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            goalTitle: currentGoalTitle,
            archetype,
            orientations: useJomoStore.getState().profile?.orientations || [],
            existingSteps: targetGoal ? getActivePhaseSteps(targetGoal).map((s) => s.title) : [],
            previousSuggestions: previousSuggestionsRef.current.titles,
            variantSeed: suggestionVersion,
          }),
        });
        const data = await res.json();
        if (cancelled) return;

        const nextMap: Record<DurationLabel, string> = { ...goalFallback };
        const receivedTitles: string[] = [];
        if (Array.isArray(data.steps)) {
          for (const item of data.steps) {
            if (
              (item.durationLabel === '5 phút' ||
                item.durationLabel === '10–15 phút' ||
                item.durationLabel === '20 phút') &&
              typeof item.title === 'string' &&
              item.title.trim()
            ) {
              nextMap[item.durationLabel as DurationLabel] = item.title.trim();
              receivedTitles.push(item.title.trim());
            }
          }
        }

        if (receivedTitles.length > 0) {
          previousSuggestionsRef.current = {
            goalTitle: currentGoalTitle,
            titles: Array.from(new Set([...previousSuggestionsRef.current.titles, ...receivedTitles])).slice(-9),
          };
        }

        setAiOptionsByDuration(nextMap);

        if (data.source !== 'ai') {
          trackClarityEvent('ai_fallback_triggered', { route: 'microsteps' });
        }
        const currentOrientations: readonly string[] =
          useJomoStore.getState().profile?.orientations || [];
        const preVerifiedOri = useJomoStore.getState().filterDraft.detectedOrientation;
        if (!targetGoal) {
          if (preVerifiedOri && currentOrientations.includes(preVerifiedOri)) {
            setAlignment('matched');
            setSuggestedNewPriority(null);
            setSelectedOrientation(preVerifiedOri);
          } else if (fl01OffTrackConfirmedRef.current || data.alignment === 'off_track') {
            setAlignment('off_track');
            setSuggestedNewPriority(
              typeof data.suggestedNewPriority === 'string' && data.suggestedNewPriority.trim()
                ? data.suggestedNewPriority.trim().slice(0, 24)
                : null,
            );
            setSelectedOrientation('');
          } else {
            setAlignment('matched');
            setSuggestedNewPriority(null);
            if (data.suggestedPriority && currentOrientations.includes(data.suggestedPriority)) {
              setSelectedOrientation(data.suggestedPriority);
            }
          }
        }

        if (!isUserEditedRef.current) {
          const activeDur = selectedDurationRef.current;
          setStepText(nextMap[activeDur] || goalFallback[activeDur]);
        }
      } catch {
        if (!cancelled) {
          setAiOptionsByDuration(goalFallback);
          if (!isUserEditedRef.current) {
            setStepText(goalFallback[selectedDurationRef.current]);
          }
          trackClarityEvent('ai_fallback_triggered', { route: 'microsteps' });
        }
      } finally {
        if (!cancelled) setAiLoading(false);
      }
    };

    void fetchSuggestions();
    return () => {
      cancelled = true;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, filterDraft.intention, filterDraft.addStepForGoalId, suggestionVersion]);

  const fetchQuickIdeasForCategory = async (category: string, matchedOrientation?: string) => {
    if (quickAbortRef.current) {
      quickAbortRef.current.abort();
    }
    const controller = new AbortController();
    quickAbortRef.current = controller;

    fl01SkipNextDebounceRef.current = true;
    fl01OffTrackConfirmedRef.current = false;
    setOffTrackPrompt(null);
    setSelectedQuickCat(category);
    if (matchedOrientation) {
      setSelectedQuickOri(matchedOrientation);
      setFilterDetectedOrientation(matchedOrientation);
    }
    setFilterIntention(category);
    setQuickIdeasLoading(true);
    setQuickIdeas([]);

    const prevForCat = previousQuickIdeasRef.current[category] || [];

    try {
      const res = await fetch('/api/ai/quick-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          category,
          archetype,
          orientations: matchedOrientation ? [matchedOrientation] : profile?.orientations || [],
          previousIdeas: prevForCat,
        }),
      });
      const data = await res.json();
      if (controller.signal.aborted) return;

      if (Array.isArray(data.ideas)) {
        const cleanIdeas = data.ideas.map((s: unknown) => stripBannedCopy(String(s)));
        setQuickIdeas(cleanIdeas);
        previousQuickIdeasRef.current[category] = Array.from(
          new Set([...prevForCat, ...cleanIdeas]),
        ).slice(-6);
      }
      if (data.source !== 'ai') {
        trackClarityEvent('ai_fallback_triggered', { route: 'quick_ideas' });
      }
    } catch {
      // keep empty/previous fallback gracefully
    } finally {
      if (!controller.signal.aborted) {
        setQuickIdeasLoading(false);
      }
    }
  };

  const triggerPrefetchAndNavigate = () => {
    const evaluated = evaluateFomoFilter({
      s1: filterDraft.s1,
      s2: filterDraft.s2,
      group: archetype,
      activeGoalsCount: activeGoals.length,
    });

    if (evaluated.outcome === 'FL.03b' || evaluated.outcome === 'FL.03c') {
      const reqKey = `${Date.now()}-${filterDraft.s1}-${filterDraft.s2}`;
      setReframePrefetch({
        key: reqKey,
        status: 'loading',
        message: '',
      });

      const targetOutcome = evaluated.outcome;
      void fetch('/api/ai/reframe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goalTitle: filterDraft.intention,
          archetype,
          outcome: targetOutcome,
          s1: filterDraft.s1,
          s2: filterDraft.s2,
          orientations: profile?.orientations || [],
        }),
      })
        .then((r) => r.json())
        .then((data) => {
          const latest = useJomoStore.getState().reframePrefetch;
          if (latest.key !== reqKey || latest.status === 'fallback') return;
          if (data.source !== 'ai') {
            trackClarityEvent('ai_fallback_triggered', { route: 'reframe' });
          }
          setReframePrefetch({
            key: reqKey,
            status: 'ready',
            message: data.message || STATIC_REFRAME[targetOutcome],
          });
        })
        .catch(() => {
          const latest = useJomoStore.getState().reframePrefetch;
          if (latest.key !== reqKey || latest.status === 'fallback') return;
          trackClarityEvent('ai_fallback_triggered', { route: 'reframe' });
          setReframePrefetch({
            key: reqKey,
            status: 'fallback',
            message: STATIC_REFRAME[targetOutcome],
          });
        });
    }

    confirmFilterSliders();
  };

  const currentUserOrientations = profile?.orientations || [
    'Bình an & bớt áp lực',
    'Tự chủ tài chính',
    'Học kỹ năng mới',
  ];

  const dynamicQuickChips: OrientationQuickChip[] = pickOrientationQuickChips(
    currentUserOrientations,
    customChipsMap,
  );

  const openEditPrioritiesSheet = () => {
    setDraftOrientations([...(profile?.orientations || currentUserOrientations)]);
    setDraftLimitNotice(false);
    setAddingCustomPriority(false);
    setCustomPriorityDraft('');
    setEditPrioritiesOpen(true);
  };

  const pp04CandidateChips = Array.from(
    new Set([
      ...(suggestedNewPriority ? [suggestedNewPriority] : []),
      ...ORIENTATION_SUGGESTIONS,
      ...obCustomOrientations,
      ...draftExtraChips,
      ...(profile?.orientations || []),
    ]),
  );

  const handleDraftChipTap = (label: string) => {
    if (draftOrientations.includes(label)) {
      setDraftOrientations((prev) => prev.filter((item) => item !== label));
      setDraftLimitNotice(false);
      return;
    }
    if (draftOrientations.length >= 3) {
      setDraftLimitNotice(true);
      setShakePriorityChip(label);
      setTimeout(() => setShakePriorityChip(null), 260);
      return;
    }
    setDraftOrientations((prev) => [...prev, label]);
    setDraftLimitNotice(false);
  };

  const handleAddCustomDraftPriority = () => {
    const cleaned = customPriorityDraft.trim().slice(0, 24);
    if (!cleaned) return;
    if (!pp04CandidateChips.includes(cleaned)) {
      setDraftExtraChips((prev) => [...prev, cleaned]);
    }
    if (draftOrientations.includes(cleaned)) {
      setCustomPriorityDraft('');
      setAddingCustomPriority(false);
      setDraftLimitNotice(false);
      return;
    }
    if (draftOrientations.length >= 3) {
      setDraftLimitNotice(true);
      return;
    }
    setDraftOrientations((prev) => [...prev, cleaned]);
    setDraftLimitNotice(false);
    setCustomPriorityDraft('');
    setAddingCustomPriority(false);
  };

  const handleSavePrioritiesInPlace = () => {
    if (draftOrientations.length !== 3) return;
    const previousOrientations: readonly string[] = profile?.orientations || [];
    const newlyPicked = draftOrientations.find((o) => !previousOrientations.includes(o));
    const nextTriple: [string, string, string] = [
      draftOrientations[0],
      draftOrientations[1],
      draftOrientations[2],
    ];

    updateProfileOrientations(nextTriple, draftExtraChips);
    setEditPrioritiesOpen(false);
    trackClarityEvent('edit_priorities_inplace', { changed: newlyPicked ? '1' : '0' });

    if (screen === 'FL.01') {
      setOffTrackPrompt(null);
      fl01OffTrackConfirmedRef.current = false;
      const recheck = matchGoalToOrientationsLocal(filterDraft.intention, nextTriple);
      if (recheck.confidence === 'high' && recheck.matchedOrientation) {
        setFilterDetectedOrientation(recheck.matchedOrientation);
      } else {
        setFilterDetectedOrientation(null);
      }
      return;
    }

    if (suggestedNewPriority && draftOrientations.includes(suggestedNewPriority)) {
      setSelectedOrientation(suggestedNewPriority);
      setFilterDetectedOrientation(suggestedNewPriority);
    } else if (newlyPicked) {
      setSelectedOrientation(newlyPicked);
      setFilterDetectedOrientation(newlyPicked);
    } else if (selectedOrientation && draftOrientations.includes(selectedOrientation)) {
      setSelectedOrientation(selectedOrientation);
      setFilterDetectedOrientation(selectedOrientation);
    } else {
      setSelectedOrientation(nextTriple[0]);
      setFilterDetectedOrientation(nextTriple[0]);
    }
    setAlignment('matched');
  };

  const handleFl01Continue = async () => {
    if (alignmentChecking) return;
    const text = filterDraft.intention.trim();
    if (!text) return;

    if (
      (selectedQuickOri && currentUserOrientations.includes(selectedQuickOri)) ||
      (filterDraft.detectedOrientation &&
        currentUserOrientations.includes(filterDraft.detectedOrientation))
    ) {
      fl01OffTrackConfirmedRef.current = false;
      navigate('FL.02');
      return;
    }

    const localQuick = matchGoalToOrientationsLocal(text, currentUserOrientations);
    if (localQuick.confidence === 'high' && localQuick.matchedOrientation) {
      setFilterDetectedOrientation(localQuick.matchedOrientation);
      fl01OffTrackConfirmedRef.current = false;
      navigate('FL.02');
      return;
    }

    setAlignmentChecking(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);

    try {
      const res = await fetch('/api/ai/check-alignment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          goalTitle: text,
          orientations: currentUserOrientations,
        }),
      });
      const data = await res.json();
      if (data?.alignment === 'off_track') {
        setFilterDetectedOrientation(null);
        setOffTrackPrompt({
          reason:
            stripBannedCopy(String(data.reason || '').trim()) ||
            'Ý định này đang nằm ngoài 3 định hướng hiện tại của bạn.',
        });
        return;
      }

      const matched =
        typeof data?.matchedOrientation === 'string' &&
        currentUserOrientations.includes(data.matchedOrientation)
          ? data.matchedOrientation
          : null;
      setFilterDetectedOrientation(matched);
      fl01OffTrackConfirmedRef.current = false;
      navigate('FL.02');
    } catch {
      // Fail-open gracefully so timeout/offline never blocks user flow
      setFilterDetectedOrientation(null);
      fl01OffTrackConfirmedRef.current = false;
      navigate('FL.02');
    } finally {
      clearTimeout(timer);
      setAlignmentChecking(false);
    }
  };

  const editPrioritiesModal = (
    <BottomSheet
      open={editPrioritiesOpen}
      onClose={() => setEditPrioritiesOpen(false)}
      title="Cập nhật 3 định hướng"
      subtitle={`Chọn đúng 3 ưu tiên hợp với bạn lúc này (đang chọn ${draftOrientations.length}/3).`}
    >
      <div className="pt-1">
        {suggestedNewPriority && !draftOrientations.includes(suggestedNewPriority) && (
          <p className="t-caption mb-2 text-[var(--text-secondary)]">
            Thẻ gợi ý hợp mục tiêu vừa lọc đặt ở đầu danh sách:{' '}
            <span className="font-semibold text-[var(--text-primary)]">{suggestedNewPriority}</span>
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {pp04CandidateChips.map((chipLabel) => {
            const selected = draftOrientations.includes(chipLabel);
            const isShaking = shakePriorityChip === chipLabel;
            return (
              <motion.div
                key={chipLabel}
                animate={isShaking ? { x: [0, -3, 3, 0] } : { x: 0 }}
                transition={{ duration: 0.22 }}
              >
                <Chip
                  selected={selected}
                  onClick={() => handleDraftChipTap(chipLabel)}
                  className="min-h-[42px]! whitespace-nowrap px-3! py-2! text-[13px]!"
                >
                  {chipLabel}
                </Chip>
              </motion.div>
            );
          })}

          {!addingCustomPriority && (
            <Chip
              dashed
              onClick={() => setAddingCustomPriority(true)}
              className="min-h-[42px]! whitespace-nowrap px-3.5! py-2! text-[13px]!"
            >
              + Tự thêm
            </Chip>
          )}
        </div>

        {addingCustomPriority && (
          <div className="mt-3 flex items-center gap-2">
            <input
              type="text"
              data-clarity-unmask="true"
              maxLength={24}
              value={customPriorityDraft}
              onChange={(e) => setCustomPriorityDraft(e.target.value)}
              placeholder="Tối đa 24 ký tự..."
              className="t-input h-[44px] flex-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-[var(--text-primary)] outline-none"
            />
            <Button hierarchy="primary" className="min-h-[44px] px-4" onClick={handleAddCustomDraftPriority}>
              Thêm
            </Button>
          </div>
        )}

        <AnimatePresence>
          {draftLimitNotice && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24 }}
              className="mt-3 overflow-hidden"
            >
              <div className="t-body-sm flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--status-calm-border)] bg-[var(--status-calm-bg)] px-3.5 py-3 text-[var(--status-calm-text)]">
                <IconInfo size={18} className="mt-0.5 shrink-0" />
                <span>
                  Bạn đã chọn đủ 3 định hướng — chạm bỏ 1 thẻ cũ trước khi thêm thẻ mới nhé.
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-5">
          <Button
            hierarchy="primary"
            fullWidth
            disabled={draftOrientations.length !== 3}
            onClick={handleSavePrioritiesInPlace}
          >
            {screen === 'FL.01' ? 'Lưu & quay lại nhập mục tiêu' : 'Lưu & quay lại bước nhỏ'}
          </Button>
        </div>
      </div>
    </BottomSheet>
  );

  if (screen === 'FL.01') {
    const matchedOri = filterDraft.detectedOrientation;

    return (
      <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-canvas)] px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-[calc(14px+env(safe-area-inset-top))]">
        {/* Top bar matching Figma fl01.png: Close X on left + centered slim progress bar */}
        <div className="flex items-center justify-between">
          <Button hierarchy="icon_circle" ariaLabel="Đóng" onClick={() => openOverlay('PP.02')}>
            <IconClose size={18} />
          </Button>
          <div className="h-1 w-28 overflow-hidden rounded-full bg-[var(--border-subtle)]">
            <div className="h-full w-1/2 rounded-full bg-[var(--action-primary-solid)]" />
          </div>
          <span className="w-[44px]" />
        </div>

        <div className="mt-5 flex-1">
          <h1 className="t-display-1 text-[var(--text-primary)]">
            Điều gì đang khiến bạn muốn bắt đầu lúc này?
          </h1>

          {/* Compact 3 Orientations bar right above textarea */}
          <div className="mt-4">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium leading-[16px] text-[#5E5B57]">
                3 định hướng hiện tại
              </span>
              <button
                type="button"
                onClick={openEditPrioritiesSheet}
                className="-my-2 inline-flex min-h-[36px] items-center px-1 text-[12.5px] font-semibold text-[#181716] hover:opacity-75"
              >
                Sửa
              </button>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {currentUserOrientations.map((ori) => (
                <span
                  key={ori}
                  className="inline-flex h-[26px] items-center rounded-full bg-[#F3F2EF] px-2.5 text-[12px] font-medium whitespace-nowrap text-[#5E5B57]"
                >
                  {ori}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-3">
            <div className="relative rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-surface)] p-3.5 focus-within:border-[1.5px] focus-within:border-[var(--border-strong)]">
              <textarea
                data-clarity-unmask="true"
                rows={4}
                maxLength={100}
                value={filterDraft.intention}
                onChange={(e) => {
                  fl01OffTrackConfirmedRef.current = false;
                  setSelectedQuickCat(null);
                  setSelectedQuickOri(null);
                  setOffTrackPrompt(null);
                  setFilterDetectedOrientation(null);
                  setFilterIntention(e.target.value);
                }}
                placeholder="VD: Luyện tiếng Anh giao tiếp, hoàn thiện Portfolio..."
                className="t-input min-h-[88px] w-full resize-none bg-transparent text-[var(--text-primary)] outline-none placeholder:text-[var(--text-disabled)]"
              />
              <div className="mt-1 flex items-center justify-between gap-2">
                {matchedOri ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F5EE] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#166534]">
                    <IconCheck size={12} />
                    <span>Khớp định hướng: {matchedOri}</span>
                  </span>
                ) : (
                  <span />
                )}
                <span className="t-caption text-[var(--text-secondary)]">
                  {filterDraft.intention.length}/100
                </span>
              </div>
            </div>
          </div>

          {/* Calm lavender pre-filter alignment prompt when intention is outside 3 orientations */}
          <AnimatePresence>
            {offTrackPrompt && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22 }}
                className="mt-3 overflow-hidden"
              >
                <div className="rounded-[var(--radius-md)] border border-[#DAD2FE] bg-[#EFECFF] p-3.5">
                  <div className="text-[11px] font-bold tracking-[0.03em] text-[#5B46C6]">
                    NHẮC NHẸ VỀ ĐỊNH HƯỚNG
                  </div>
                  <p className="t-body-sm mt-1 text-[#181716]">
                    {offTrackPrompt.reason} Bạn có muốn đổi lại định hướng cho khớp hơn, hay vẫn tiếp tục lọc?
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Button
                      hierarchy="primary"
                      className="min-h-[42px]! px-3! text-[13px]!"
                      onClick={() => {
                        fl01OffTrackConfirmedRef.current = true;
                        setFilterDetectedOrientation(null);
                        setOffTrackPrompt(null);
                        navigate('FL.02');
                      }}
                    >
                      Vẫn tiếp tục lọc
                    </Button>
                    <Button
                      hierarchy="secondary"
                      className="min-h-[42px]! border-[#DAD2FE]! bg-white! px-3! text-[13px]! text-[#5B46C6]!"
                      onClick={openEditPrioritiesSheet}
                    >
                      Đổi định hướng
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="t-body-sm mt-4 text-[var(--text-secondary)]">
            Gợi ý theo định hướng của bạn:
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {dynamicQuickChips.map((chip) => (
              <Chip
                key={`${chip.matchedOrientation}-${chip.label}`}
                selected={selectedQuickCat === chip.label}
                onClick={() =>
                  void fetchQuickIdeasForCategory(chip.label, chip.matchedOrientation)
                }
              >
                {chip.label}
              </Chip>
            ))}
          </div>

          {/* Activity Suggestions triggered by tapping any quick chip */}
          <AnimatePresence>
            {selectedQuickCat && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden"
              >
                <div className="mt-4 rounded-[var(--radius-md)] border border-[var(--status-calm-border)] bg-[var(--status-calm-bg)] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="t-caption flex items-center gap-1.5 font-semibold text-[var(--status-calm-text)]">
                      <IconSparkle size={14} />
                      <span>Gợi ý từ JOMO cho “{selectedQuickCat}”:</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void fetchQuickIdeasForCategory(selectedQuickCat, selectedQuickOri || undefined)
                      }
                      className="t-caption rounded-full bg-white/80 px-2.5 py-0.5 text-[var(--status-calm-text)] hover:bg-white"
                    >
                      Đổi gợi ý
                    </button>
                  </div>

                  {quickIdeasLoading ? (
                    <div className="mt-2.5 space-y-2">
                      <div className="h-9 w-full animate-pulse rounded-[12px] bg-white/70" />
                      <div className="h-9 w-full animate-pulse rounded-[12px] bg-white/70" />
                      <div className="h-9 w-5/6 animate-pulse rounded-[12px] bg-white/70" />
                    </div>
                  ) : (
                    <div className="mt-2.5 space-y-2">
                      {quickIdeas.map((idea) => {
                        const isPicked = filterDraft.intention === idea;
                        return (
                          <button
                            key={idea}
                            type="button"
                            onClick={() => {
                              fl01SkipNextDebounceRef.current = true;
                              if (selectedQuickOri) {
                                setFilterDetectedOrientation(selectedQuickOri);
                              }
                              setFilterIntention(idea);
                            }}
                            className={`t-body-sm flex w-full items-center justify-between gap-2 rounded-[12px] border px-3 py-2 text-left transition-colors ${
                              isPicked
                                ? 'border-[var(--border-strong)] bg-white font-medium text-[var(--text-primary)]'
                                : 'border-transparent bg-white/85 text-[var(--text-primary)] hover:bg-white'
                            }`}
                          >
                            <span>{idea}</span>
                            {isPicked && <IconCheck size={14} className="shrink-0 text-[var(--text-primary)]" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-6 pt-2">
          <Button
            hierarchy="primary"
            fullWidth
            disabled={!filterDraft.intention.trim() || alignmentChecking}
            onClick={() => void handleFl01Continue()}
          >
            {alignmentChecking ? 'Đang đối chiếu...' : 'Tiếp tục'}
          </Button>
        </div>

        {editPrioritiesModal}
      </div>
    );
  }

  if (screen === 'FL.02') {
    const s1Meta = getSlider1Meta(filterDraft.s1);
    const s2Meta = getSlider2Meta(filterDraft.s2);
    const liveEval = evaluateFomoFilter({
      s1: filterDraft.s1,
      s2: filterDraft.s2,
      group: archetype,
      activeGoalsCount: activeGoals.length,
    });

    const previewMap = {
      Positive: {
        boxClass:
          'border-[var(--status-positive-border)] bg-[var(--status-positive-bg)] text-[var(--status-positive-text)]',
        title: 'Gợi ý: Nhịp khá ổn để thử ngay',
        desc: `Xuất phát khá tự thân và đang giữ ${activeGoals.length}/${maxSlots} mục tiêu. Mình có thể chia bước đầu nhỏ gọn luôn.`,
      },
      Neutral: {
        boxClass:
          'border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] text-[var(--status-warn-text)]',
        title: `Gợi ý: Đang đầy sức chứa (${activeGoals.length}/${maxSlots})`,
        desc: 'Ý định này hợp nhịp, nhưng tuần này đã kín chỗ. Tiếp theo mình có thể chọn đổi chỗ 1 việc hoặc cất Kho 72h.',
      },
      Calm72h: {
        boxClass:
          'border-[var(--status-calm-border)] bg-[var(--status-calm-bg)] text-[var(--status-calm-text)]',
        title: 'Gợi ý: Cất tạm Kho 72 giờ',
        desc: 'Có vẻ hơi áp lực lúc này — gợi ý cất tạm 72 giờ để hạ nhiệt nhé.',
      },
    } as const;

    const previewCopy = previewMap[liveEval.previewTone];

    return (
      <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-canvas)] px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-[calc(14px+env(safe-area-inset-top))]">
        {/* Top bar matching Figma fl02.png */}
        <div className="flex items-center justify-between">
          <Button hierarchy="icon_circle" ariaLabel="Quay lại" onClick={() => navigate('FL.01')}>
            <IconArrowLeft size={18} />
          </Button>
          <div className="h-1 w-28 overflow-hidden rounded-full bg-[var(--border-subtle)]">
            <div className="h-full w-full rounded-full bg-[var(--action-primary-solid)]" />
          </div>
          <Button hierarchy="icon_circle" ariaLabel="Đóng" onClick={() => openOverlay('PP.02')}>
            <IconClose size={18} />
          </Button>
        </div>

        <div className="mt-4 flex-1 space-y-4">
          <div className="rounded-[14px] bg-[var(--bg-surface-muted)] px-4 py-3">
            <p className="t-body text-[var(--text-primary)]">{filterDraft.intention}</p>
          </div>

          <h2 className="t-heading-2 text-[var(--text-primary)]">
            Kéo nhẹ 2 thanh theo cảm giác thật lúc này
          </h2>

          <div className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]">
            <FilterSlider5Step
              id="s1"
              questionLabel="1. Ý định này đến từ đâu?"
              value={filterDraft.s1}
              onChange={(s1) => setFilterSliders(s1, filterDraft.s2)}
              leftLabel="Mình muốn"
              rightLabel="Thấy người khác làm"
              statusLabel={s1Meta.label}
              statusTone={
                s1Meta.tone === 'Positive'
                  ? 'positive'
                  : s1Meta.tone === 'Neutral'
                    ? 'neutral'
                    : 'calm72h'
              }
            />

            <FilterSlider5Step
              id="s2"
              questionLabel="2. Lịch tuần này của bạn"
              value={filterDraft.s2}
              onChange={(s2) => setFilterSliders(filterDraft.s1, s2)}
              leftLabel="Thoáng"
              rightLabel="Dày"
              statusLabel={s2Meta.label}
              statusTone={
                s2Meta.tone === 'Positive'
                  ? 'positive'
                  : s2Meta.tone === 'Neutral'
                    ? 'neutral'
                    : 'calm72h'
              }
            />
          </div>

          <div
            className={`rounded-[var(--radius-md)] border p-3.5 transition-colors duration-200 ${previewCopy.boxClass}`}
          >
            <div className="flex items-start gap-2.5">
              <IconInfo size={18} className="mt-0.5 shrink-0" />
              <div>
                <div className="t-label-control">{previewCopy.title}</div>
                <p className="t-body-sm mt-0.5 opacity-95">{previewCopy.desc}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-2">
          <Button hierarchy="primary" fullWidth onClick={triggerPrefetchAndNavigate}>
            Xem gợi ý
          </Button>
        </div>
      </div>
    );
  }

  if (screen === 'FL.03a') {
    return (
      <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-canvas)] px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-[calc(14px+env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <Button hierarchy="icon_circle" ariaLabel="Quay lại" onClick={() => navigate('FL.02')}>
            <IconArrowLeft size={18} />
          </Button>
          <Button hierarchy="icon_circle" ariaLabel="Đóng" onClick={() => openOverlay('PP.02')}>
            <IconClose size={18} />
          </Button>
        </div>

        <div className="mt-5 flex-1">
          <Tag tone="positive">
            <IconCheck size={13} />
            <span>NHỊP KHÁ ỔN ĐỂ THỬ</span>
          </Tag>
          <h1 className="t-display-1 mt-3 text-[var(--text-primary)]">
            Ý định này hợp với nhịp hiện tại của bạn
          </h1>
          <p className="t-body mt-2 text-[var(--text-secondary)]">
            Bạn đang tò mò thật và tuần này vẫn còn chỗ thở. Chuyển nó thành một bước đầu thật nhỏ để đỡ ngợp nhé.
          </p>

          <div className="mt-5 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]">
            <div className="t-title-card text-[var(--text-primary)]">{filterDraft.intention}</div>
            <div className="my-3 h-[1px] bg-[var(--border-subtle)]" />
            <div className="t-label-control flex items-center gap-2 text-[var(--status-positive-text)]">
              <IconCheck size={15} className="shrink-0" />
              <span>
                Đang giữ: {activeGoals.length}/{maxSlots} mục tiêu · Còn {maxSlots - activeGoals.length} chỗ trống
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <Button hierarchy="primary" fullWidth onClick={() => navigate('FL.04')}>
            Ghi nhận &amp; Chia bước nhỏ
          </Button>
          <Button hierarchy="ghost" fullWidth onClick={vaultCurrentDraftGoal}>
            Cất tạm 72 giờ cho chắc
          </Button>
        </div>
      </div>
    );
  }

  if (screen === 'FL.03b') {
    const showShimmer = reframePrefetch.status === 'loading';
    const message = reframePrefetch.message || STATIC_REFRAME['FL.03b'];

    return (
      <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-canvas)] px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-[calc(14px+env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <Button hierarchy="icon_circle" ariaLabel="Quay lại" onClick={() => navigate('FL.02')}>
            <IconArrowLeft size={18} />
          </Button>
          <Button hierarchy="icon_circle" ariaLabel="Đóng" onClick={() => openOverlay('PP.02')}>
            <IconClose size={18} />
          </Button>
        </div>

        <div className="mt-5 flex-1">
          <Tag tone="calm72h">
            <IconSparkle size={13} />
            <span>NÊN HẠ NHIỆT 72 GIỜ</span>
          </Tag>
          <h1 className="t-display-1 mt-3 text-[var(--text-primary)]">
            Cất tạm 72 giờ để lòng dịu lại chút nhé?
          </h1>

          <div className="mt-3 min-h-[48px]">
            {showShimmer ? (
              <div className="space-y-2 pt-1">
                <div className="h-4 w-full animate-pulse rounded-full bg-[var(--border-subtle)]" />
                <div className="h-4 w-4/5 animate-pulse rounded-full bg-[var(--border-subtle)]" />
              </div>
            ) : (
              <p className="t-body text-[var(--text-secondary)]">{message}</p>
            )}
          </div>

          <div className="mt-5 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]">
            <div className="t-title-card text-[var(--text-primary)]">{filterDraft.intention}</div>
            <div className="my-3 h-[1px] bg-[var(--border-subtle)]" />
            <div className="t-label-control flex items-center gap-2 text-[var(--status-calm-text)]">
              <IconSparkle size={15} className="shrink-0" />
              <span>Lưu vào Kho Tạm gác · Mở lại sau 72 giờ</span>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <Button hierarchy="primary" fullWidth onClick={vaultCurrentDraftGoal}>
            Gửi vào Kho 72 giờ
          </Button>
          <Button
            hierarchy="ghost"
            fullWidth
            onClick={() => {
              if (activeGoals.length >= maxSlots) navigate('FL.03c');
              else navigate('FL.04');
            }}
          >
            Vẫn giữ để làm ngay
          </Button>
        </div>
      </div>
    );
  }

  if (screen === 'FL.03c') {
    const showShimmer = reframePrefetch.status === 'loading';
    const message = reframePrefetch.message || STATIC_REFRAME['FL.03c'];

    return (
      <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-canvas)] px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-[calc(14px+env(safe-area-inset-top))]">
        {/* Header matching Figma fl03c.png */}
        <div className="flex items-center justify-between">
          <Button hierarchy="icon_circle" ariaLabel="Quay lại" onClick={() => navigate('FL.02')}>
            <IconArrowLeft size={18} />
          </Button>
          <Button hierarchy="icon_circle" ariaLabel="Đóng" onClick={() => openOverlay('PP.02')}>
            <IconClose size={18} />
          </Button>
        </div>

        <div className="mt-4 flex-1">
          <Tag tone="warmSlot">
            <IconInfo size={14} />
            <span>
              ĐÃ ĐẦY SỨC CHỨA ({activeGoals.length}/{maxSlots})
            </span>
          </Tag>

          <h1 className="t-display-1 mt-3 text-[var(--text-primary)]">
            Tuần này sức của bạn vừa đủ cho {maxSlots} việc rồi
          </h1>

          <div className="mt-2 min-h-[44px]">
            {showShimmer ? (
              <div className="space-y-2 pt-1">
                <div className="h-4 w-full animate-pulse rounded-full bg-[var(--border-subtle)]" />
                <div className="h-4 w-3/4 animate-pulse rounded-full bg-[var(--border-subtle)]" />
              </div>
            ) : (
              <p className="t-body-sm text-[var(--text-secondary)]">{message}</p>
            )}
          </div>

          <div className="mt-4 space-y-2.5">
            {activeGoals.map((goal) => {
              const selected = filterDraft.swapTargetId === goal.id;
              return (
                <motion.button
                  key={goal.id}
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  transition={MOTION_PRESETS.springTactile}
                  onClick={() => selectSwapTarget(goal.id)}
                  className={`flex w-full items-center gap-3.5 rounded-[var(--radius-md)] border p-4 text-left transition-colors ${
                    selected
                      ? 'border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-control)]'
                  }`}
                >
                  {/* Clean left Radio Circle matching Figma fl03c.png — zero wrapping issues */}
                  <span
                    className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border transition-colors ${
                      selected
                        ? 'border-[var(--border-strong)] bg-[var(--action-primary-solid)] text-white'
                        : 'border-[1.5px] border-[var(--border-control)] bg-transparent'
                    }`}
                  >
                    {selected && <IconCheck size={12} />}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="t-title-card text-[var(--text-primary)]">{goal.title}</div>
                    <div className="t-body-sm text-[var(--text-secondary)]">
                      Đang làm · {getActivePhaseSteps(goal).length} bước nhỏ
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 space-y-2.5 pt-2">
          <Button
            hierarchy="primary"
            fullWidth
            disabled={!filterDraft.swapTargetId}
            onClick={() => navigate('FL.04')}
          >
            Đổi chỗ &amp; Chia bước nhỏ
          </Button>
          <Button hierarchy="ghost" fullWidth onClick={vaultCurrentDraftGoal}>
            Giữ lịch cũ, cất việc mới vào Kho 72 giờ
          </Button>
        </div>
      </div>
    );
  }

  if (screen === 'FL.04') {
    const isAddStepMode = Boolean(filterDraft.addStepForGoalId);
    const showPriorityNudge = !aiLoading && (alignment === 'off_track' || !selectedOrientation);

    const handleSelectDuration = (dur: DurationLabel) => {
      setSelectedDuration(dur);
      if (!isUserEdited) {
        const goalFallback = buildSmartMicrostepsFallback(filterDraft.intention);
        setStepText(aiOptionsByDuration[dur] || goalFallback[dur]);
      }
    };

    const handleRegenerate = () => {
      isUserEditedRef.current = false;
      setIsUserEdited(false);
      setSuggestionVersion((v) => v + 1);
    };

    const effectiveSchedule = customScheduleMode
      ? customScheduleInput.trim() || 'Cuối tuần'
      : selectedSchedule;

    return (
      <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-canvas)] px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-[calc(14px+env(safe-area-inset-top))]">
        {/* Header matching Figma fl04.png */}
        <div className="flex items-center justify-between">
          <Button
            hierarchy="icon_circle"
            ariaLabel="Quay lại"
            onClick={() => (isAddStepMode ? goBack() : navigate(filterDraft.outcome))}
          >
            <IconArrowLeft size={18} />
          </Button>
          <span className="t-label-control text-[var(--text-secondary)]">Chia bước nhỏ</span>
          <Button
            hierarchy="icon_circle"
            ariaLabel="Đóng"
            onClick={() => (isAddStepMode ? goBack() : openOverlay('PP.02'))}
          >
            <IconClose size={18} />
          </Button>
        </div>

        <div className="mt-4 flex-1 space-y-4">
          <div className="rounded-[var(--radius-md)] bg-[var(--bg-surface-muted)] px-3.5 py-3">
            <h1 className="t-title-card text-[var(--text-primary)]">{filterDraft.intention}</h1>
            <p className="t-caption mt-0.5 text-[var(--text-secondary)]">
              Nhóm {archetype} · {activeGoals.length}/{maxSlots} mục tiêu · Gợi ý bước {groupConfig.defaultDurationDisplay}
            </p>
            {!isAddStepMode && (
              <div className="t-caption mt-1 flex items-center gap-1 text-[11.5px] tracking-[-0.015em] text-[var(--text-secondary)]">
                <IconSparkle size={12} className="shrink-0" />
                <span className="whitespace-nowrap">Tự gợi ý sẵn lộ trình 3 chặng từ bước này · Chỉnh được sau.</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <span className="t-label-control block text-[var(--text-primary)]">
              Bước nhỏ đầu tiên (có thể sửa lại)
            </span>

            <div className="relative rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-surface)] p-3.5 focus-within:border-[1.5px] focus-within:border-[var(--border-strong)]">
              <div className="relative flex items-start gap-2">
                {aiLoading && !isUserEdited && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 right-6 space-y-2 py-1"
                  >
                    <div className="h-4 w-full animate-pulse rounded-full bg-[var(--border-subtle)]" />
                    <div className="h-4 w-5/6 animate-pulse rounded-full bg-[var(--border-subtle)]" />
                    <div className="h-4 w-2/3 animate-pulse rounded-full bg-[var(--border-subtle)]" />
                  </div>
                )}
                <textarea
                  data-clarity-unmask="true"
                  rows={3}
                  value={aiLoading && !isUserEdited ? '' : stepText}
                  onFocus={() => {
                    if (aiLoading && !isUserEditedRef.current) {
                      isUserEditedRef.current = true;
                      setIsUserEdited(true);
                      setStepText('');
                    }
                  }}
                  onChange={(e) => {
                    isUserEditedRef.current = true;
                    setStepText(e.target.value);
                    setIsUserEdited(true);
                  }}
                  placeholder={aiLoading && !isUserEdited ? '' : 'Viết 1 hành động nhỏ gọn...'}
                  className="t-input min-h-[72px] w-full resize-none bg-transparent text-[var(--text-primary)] outline-none"
                />
                <IconEdit size={16} className="mt-1 shrink-0 text-[var(--text-secondary)]" />
              </div>
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleRegenerate}
                  className="t-caption inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--status-calm-bg)] px-2.5 py-1 text-[var(--status-calm-text)] hover:opacity-90"
                >
                  <IconSparkle size={12} />
                  <span>{aiLoading ? 'Đang gợi ý...' : 'Gợi ý cách khác'}</span>
                </button>
              </div>
            </div>
          </div>

          <div>
            <p className="t-label-control text-[var(--text-primary)]">Thời lượng ước tính</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DURATION_OPTIONS.map((dur) => (
                <Chip
                  key={dur}
                  selected={selectedDuration === dur}
                  onClick={() => handleSelectDuration(dur)}
                >
                  {dur}
                </Chip>
              ))}
            </div>
          </div>

          <div>
            <p className="t-label-control text-[var(--text-primary)]">Thời điểm nhẹ để bắt đầu</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SCHEDULE_OPTIONS.map((sch) => (
                <Chip
                  key={sch}
                  selected={!customScheduleMode && selectedSchedule === sch}
                  onClick={() => {
                    setCustomScheduleMode(false);
                    setSelectedSchedule(sch);
                  }}
                >
                  {sch}
                </Chip>
              ))}
              <Chip
                dashed={!customScheduleMode}
                selected={customScheduleMode}
                onClick={() => setCustomScheduleMode(true)}
              >
                + Tự chọn
              </Chip>
            </div>
            {customScheduleMode && (
              <input
                type="text"
                data-clarity-unmask="true"
                maxLength={24}
                value={customScheduleInput}
                onChange={(e) => setCustomScheduleInput(e.target.value)}
                placeholder="VD: Sáng thứ 7..."
                className="t-input mt-2.5 h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-[var(--text-primary)] outline-none"
              />
            )}
          </div>

          {!isAddStepMode && (
            <div>
              <p className="t-label-control text-[var(--text-primary)]">
                Gắn với định hướng của bạn (Không bắt buộc)
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(profile?.orientations || []).map((ori) => (
                  <Chip
                    key={ori}
                    selected={selectedOrientation === ori}
                    onClick={() =>
                      setSelectedOrientation((prev) => (prev === ori ? '' : ori))
                    }
                  >
                    {ori}
                  </Chip>
                ))}
              </div>
              {showPriorityNudge ? (
                <div className="mt-2.5 rounded-[16px] border border-[#EBEBEA] bg-[#F5F5F4] px-3 py-2.5 text-[12.5px] leading-[1.45] text-[#5E5B57]">
                  <span>
                    Mục tiêu này nằm ngoài 3 định hướng hiện tại — bạn vẫn có thể giữ làm khám phá mới, hoặc{' '}
                    <button
                      type="button"
                      onClick={openEditPrioritiesSheet}
                      className="-my-2.5 inline-flex min-h-[44px] items-center font-semibold text-[#181716] underline decoration-[#D6D3CE] underline-offset-2 hover:opacity-80"
                    >
                      Đổi định hướng ›
                    </button>
                  </span>
                </div>
              ) : (
                <p className="t-caption mt-2 text-[var(--text-secondary)]">
                  Giúp bạn nhìn lại tiến độ theo từng ưu tiên ở mục Hồ sơ.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="mt-5 pt-2">
          <Button
            hierarchy="primary"
            fullWidth
            disabled={!stepText.trim() || (aiLoading && !isUserEdited)}
            onClick={() => {
              if (isUserEdited) {
                trackClarityEvent('ai_microstep_edited', { duration: selectedDuration });
              }
              saveMicrostepAndGoal({
                stepTitle: stepText,
                durationLabel: selectedDuration,
                scheduleLabel: effectiveSchedule,
                orientationTag: selectedOrientation || 'Khám phá ngoài khung',
              });
            }}
          >
            {isAddStepMode ? 'Thêm bước nhỏ này' : 'Chốt bước nhỏ này'}
          </Button>
        </div>

        {editPrioritiesModal}
      </div>
    );
  }

  return null;
}
