'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  ARCHETYPES,
  ORIENTATION_SUGGESTIONS,
  buildFallbackPhases,
  createMinhAnhDemoState,
  ensureGoalPhases,
  getActivePhase,
  type AppState,
  type ArchetypeId,
  type DurationLabel,
  type GoalItem,
  type GoalPhase,
  type PhaseReflectionMood,
} from '@/data/jomo-data';
import {
  classifyArchetype,
  evaluateFomoFilter,
  type FilterOutcome,
  todayISO,
} from '@/lib/rules';
import { muteClarityForDemo, trackClarityEvent, unmuteClarityIfRegularReset } from '@/lib/clarity';

export type ScreenId =
  | 'OB.01'
  | 'OB.02'
  | 'OB.03'
  | 'OB.04'
  | 'OB.05a'
  | 'OB.05b'
  | 'OB.06'
  | 'FL.01'
  | 'FL.02'
  | 'FL.03a'
  | 'FL.03b'
  | 'FL.03c'
  | 'FL.04'
  | 'HM.01'
  | 'PL.01a'
  | 'PL.01b'
  | 'PL.02'
  | 'PL.03'
  | 'PR.01';

export type OverlayId =
  | 'NONE'
  | 'PP.01'
  | 'PP.02'
  | 'PP.03'
  | 'REWARDS_LIST'
  | 'REWARD_DETAIL'
  | 'OB.07'
  | 'OB.07b'
  | 'OB.07c'
  | 'DEMO';

export interface ToastUndoState {
  kind: 'vault' | 'release_vault' | 'rest' | 'rest_already' | 'phase_complete' | 'info';
  message: string;
  actionLabel?: string;
  goalId?: string;
  title?: string;
  dateISO?: string;
  phaseIndex?: 1 | 2 | 3;
  durationMs?: number;
  expiresAt: number;
}

export interface ReframePrefetch {
  key: string;
  status: 'idle' | 'loading' | 'ready' | 'fallback';
  message: string;
}

interface FilterDraft {
  intention: string;
  detectedOrientation: string | null;
  s1: 1 | 2 | 3 | 4 | 5;
  s2: 1 | 2 | 3 | 4 | 5;
  outcome: FilterOutcome;
  swapTargetId: string | null;
  addStepForGoalId: string | null;
}

interface PhaseModalTarget {
  goalId: string;
  phaseIndex: 1 | 2 | 3;
}

interface JomoStore extends AppState {
  hasHydrated: boolean;
  screen: ScreenId;
  previousScreen: ScreenId | null;
  overlay: OverlayId;
  backdropMode: 'warm' | 'dark';
  demoBadgeVisible: boolean;
  toastUndo: ToastUndoState | null;

  activeGoalId: string | null;
  goalCompleteId: string | null;
  phaseCompleteModal: PhaseModalTarget | null;
  rewardDetailModal: PhaseModalTarget | null;
  rewardDetailReturnOverlay: 'NONE' | 'PP.03' | 'REWARDS_LIST' | 'PL.03_TO_PLAN';

  // Onboarding working draft
  obQuestionIdx: number;
  obAnswers: Record<number, { key: 'A' | 'B' | 'C' | 'D'; score: 1 | 2 | 3 | 4 }>;
  obOrientations: string[];
  obCustomOrientations: string[];
  ob03EditOnly: boolean;
  ob06EditOnly: boolean;
  computedBorderline: boolean;
  computedHighPace: boolean;

  // Flow 2 working draft + AI caches
  filterDraft: FilterDraft;
  reframePrefetch: ReframePrefetch;
  reflectCache: Record<string, { summary: string; source: string }>;

  // Actions
  setHasHydrated: (v: boolean) => void;
  setBackdropMode: (mode: 'warm' | 'dark') => void;
  setDemoBadgeVisible: (v: boolean) => void;
  navigate: (next: ScreenId, opts?: { rememberBack?: boolean }) => void;
  goBack: () => void;
  openOverlay: (overlay: OverlayId) => void;
  closeOverlay: () => void;
  showToast: (toast: Omit<ToastUndoState, 'expiresAt'> & { durationMs?: number }) => void;

  // Onboarding actions
  startOnboarding: () => void;
  answerQuestion: (qId: number, key: 'A' | 'B' | 'C' | 'D', score: 1 | 2 | 3 | 4) => void;
  setObQuestionIdx: (idx: number) => void;
  toggleOrientation: (label: string) => 'added' | 'removed' | 'limit';
  addCustomOrientation: (label: string) => 'added' | 'limit' | 'duplicate' | 'empty';
  finalizeOnboardingAnalysis: () => void;
  changeArchetypeManual: (group: ArchetypeId) => void;
  setReminder: (time: string, enabled: boolean) => void;
  finishOnboardingToHome: (authMode: 'google' | 'apple' | 'guest') => void;
  openEditOrientationsFromProfile: () => void;
  saveOrientationsFromProfile: () => void;
  updateProfileOrientations: (nextOrientations: [string, string, string], extraCustom?: string[]) => void;
  openReminderFromProfile: () => void;

  // Flow 2 actions
  openNewFilter: () => void;
  openAddStepForGoal: (goalId: string, returnScreen?: ScreenId) => void;
  setFilterIntention: (text: string) => void;
  setFilterDetectedOrientation: (orientation: string | null) => void;
  setFilterSliders: (s1: 1 | 2 | 3 | 4 | 5, s2: 1 | 2 | 3 | 4 | 5) => void;
  confirmFilterSliders: () => void;
  setReframePrefetch: (patch: Partial<ReframePrefetch>) => void;
  selectSwapTarget: (goalId: string) => void;
  vaultCurrentDraftGoal: () => void;
  saveMicrostepAndGoal: (params: {
    stepTitle: string;
    durationLabel: DurationLabel;
    scheduleLabel: string;
    orientationTag: string;
  }) => void;
  applyGoalRoadmap: (goalId: string, phases: GoalPhase[], status: 'ready' | 'fallback') => void;
  confirmExitFilterFlow: () => void;

  // Daily loop & PL.02 / PL.03 / PP.03 actions
  openGoalDetail: (goalId: string) => void;
  openPhaseComplete: (goalId: string, phaseIndex: 1 | 2 | 3) => void;
  openGoalComplete: (goalId: string) => void;
  openRewardsList: () => void;
  openRewardDetail: (
    goalId: string,
    phaseIndex: 1 | 2 | 3,
    returnTo?: 'NONE' | 'PP.03' | 'REWARDS_LIST' | 'PL.03_TO_PLAN',
  ) => void;
  closeRewardDetail: () => void;
  setPhaseReflectionMood: (goalId: string, phaseIndex: 1 | 2 | 3, mood: PhaseReflectionMood) => void;
  advanceToNextPhase: (goalId: string, phaseIndex: 1 | 2 | 3) => void;
  stayInCurrentPhase: (goalId: string, phaseIndex: 1 | 2 | 3) => void;

  toggleMicrostepDone: (
    goalId: string,
    stepId: string,
    opts?: { source?: 'PL.02' | 'OUTSIDE' },
  ) => { phaseJustCompleted: boolean; phaseIndex?: 1 | 2 | 3 };
  rescheduleMicrostep: (goalId: string, stepId: string, newScheduleLabel: string) => void;
  moveGoalToVault72h: (goalId: string) => void;
  handleToastAction: () => void;
  undoMoveToVault: () => void;
  dismissToastUndo: () => void;
  releaseVaultedGoal: (goalId: string) => void;
  restoreVaultedGoal: (goalId: string) => void;
  logRestDayToday: () => boolean;
  setReflectCache: (hash: string, summary: string, source: string) => void;

  // Demo controls
  loadMinhAnhDemo: () => void;
  triggerDemoGoalComplete: () => void;
  fastForward72h: () => void;
  resetAll: () => void;
}

const DEFAULT_ORIENTATIONS: [string, string, string] = [
  'Bình an & bớt áp lực',
  'Tự chủ tài chính',
  'Học kỹ năng mới',
];

const INITIAL_FILTER_DRAFT: FilterDraft = {
  intention: '',
  detectedOrientation: null,
  s1: 4,
  s2: 4,
  outcome: 'FL.03b',
  swapTargetId: null,
  addStepForGoalId: null,
};

function runBackgroundRoadmapFetch(params: {
  goalId: string;
  goalTitle: string;
  firstStepTitle: string;
  durationLabel: DurationLabel;
  scheduleLabel: string;
  archetype: ArchetypeId;
  orientationTag: string;
  fallbackPhases: GoalPhase[];
  applyRoadmap: (goalId: string, phases: GoalPhase[], status: 'ready' | 'fallback') => void;
}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  fetch('/api/ai/roadmap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: controller.signal,
    body: JSON.stringify({
      goalTitle: params.goalTitle,
      firstStepTitle: params.firstStepTitle,
      durationLabel: params.durationLabel,
      scheduleLabel: params.scheduleLabel,
      archetype: params.archetype,
      orientationTag: params.orientationTag,
    }),
  })
    .then((r) => r.json())
    .then((data) => {
      clearTimeout(timer);
      if (Array.isArray(data?.phases) && data.phases.length === 3) {
        params.applyRoadmap(params.goalId, data.phases, data.source === 'ai' ? 'ready' : 'fallback');
      } else {
        params.applyRoadmap(params.goalId, params.fallbackPhases, 'fallback');
      }
    })
    .catch(() => {
      clearTimeout(timer);
      params.applyRoadmap(params.goalId, params.fallbackPhases, 'fallback');
    });
}

export const useJomoStore = create<JomoStore>()(
  persist(
    (set, get) => ({
      hasHydrated: false,
      profile: null,
      goals: [],
      restDays: [],
      cooledFomoCount: 0,
      demoTimeOffsetMs: 0,

      screen: 'OB.01',
      previousScreen: null,
      overlay: 'NONE',
      backdropMode: 'warm',
      demoBadgeVisible: false,
      toastUndo: null,

      activeGoalId: null,
      goalCompleteId: null,
      phaseCompleteModal: null,
      rewardDetailModal: null,
      rewardDetailReturnOverlay: 'NONE',

      obQuestionIdx: 0,
      obAnswers: {},
      obOrientations: [...DEFAULT_ORIENTATIONS],
      obCustomOrientations: [],
      ob03EditOnly: false,
      ob06EditOnly: false,
      computedBorderline: false,
      computedHighPace: false,

      filterDraft: { ...INITIAL_FILTER_DRAFT },
      reframePrefetch: { key: '', status: 'idle', message: '' },
      reflectCache: {},

      setHasHydrated: (v) => set({ hasHydrated: v }),
      setBackdropMode: (mode) => set({ backdropMode: mode }),
      setDemoBadgeVisible: (v) => set({ demoBadgeVisible: v }),

      navigate: (next, opts) =>
        set((state) => ({
          previousScreen: opts?.rememberBack ? state.screen : state.previousScreen,
          screen: next,
        })),

      goBack: () =>
        set((state) => ({
          screen: state.previousScreen || 'HM.01',
          previousScreen: null,
        })),

      openOverlay: (overlay) => set({ overlay }),
      closeOverlay: () =>
        set({
          overlay: 'NONE',
          phaseCompleteModal: null,
          rewardDetailModal: null,
          rewardDetailReturnOverlay: 'NONE',
        }),

      showToast: (toast) => {
        const dur = toast.durationMs ?? 3000;
        set({
          toastUndo: {
            ...toast,
            durationMs: dur,
            expiresAt: Date.now() + dur,
          },
        });
      },

      startOnboarding: () =>
        set({
          screen: 'OB.02',
          obQuestionIdx: 0,
          obAnswers: {},
          obOrientations: [],
          obCustomOrientations: [],
          ob03EditOnly: false,
          ob06EditOnly: false,
          overlay: 'NONE',
        }),

      answerQuestion: (qId, key, score) =>
        set((state) => ({
          obAnswers: { ...state.obAnswers, [qId]: { key, score } },
        })),

      setObQuestionIdx: (idx) => set({ obQuestionIdx: Math.max(0, Math.min(9, idx)) }),

      toggleOrientation: (label) => {
        const current = get().obOrientations;
        if (current.includes(label)) {
          set({ obOrientations: current.filter((item) => item !== label) });
          return 'removed';
        }
        if (current.length >= 3) {
          return 'limit';
        }
        set({ obOrientations: [...current, label] });
        return 'added';
      },

      addCustomOrientation: (rawLabel) => {
        const label = rawLabel.trim().slice(0, 24);
        if (!label) return 'empty';
        const state = get();
        if (state.obOrientations.includes(label) || state.obCustomOrientations.includes(label)) {
          return 'duplicate';
        }
        if (state.obOrientations.length >= 3) {
          set({ obCustomOrientations: [...state.obCustomOrientations, label] });
          return 'limit';
        }
        set({
          obCustomOrientations: [...state.obCustomOrientations, label],
          obOrientations: [...state.obOrientations, label],
        });
        return 'added';
      },

      finalizeOnboardingAnalysis: () => {
        const state = get();
        let sx = 0;
        let sy = 0;
        for (let i = 1; i <= 5; i += 1) {
          sx += state.obAnswers[i]?.score ?? 2;
        }
        for (let j = 6; j <= 10; j += 1) {
          sy += state.obAnswers[j]?.score ?? 3;
        }
        const result = classifyArchetype(sx, sy);
        const finalOrientations: [string, string, string] = [
          state.obOrientations[0] || DEFAULT_ORIENTATIONS[0],
          state.obOrientations[1] || DEFAULT_ORIENTATIONS[1],
          state.obOrientations[2] || DEFAULT_ORIENTATIONS[2],
        ];
        set({
          computedBorderline: result.isBorderline,
          computedHighPace: result.highPaceWarning,
          profile: {
            name: state.profile?.name || 'Bạn',
            archetype: result.group,
            scores: { sx, sy },
            orientations: finalOrientations,
            reminderTime: state.profile?.reminderTime || '21:30',
            reminderEnabled: state.profile?.reminderEnabled ?? true,
            onboardingCompleted: state.profile?.onboardingCompleted ?? false,
          },
          screen: 'OB.04',
        });
      },

      changeArchetypeManual: (group) =>
        set((state) => ({
          profile: state.profile
            ? { ...state.profile, archetype: group }
            : {
                name: 'Bạn',
                archetype: group,
                scores: { sx: 10, sy: 15 },
                orientations: [...DEFAULT_ORIENTATIONS],
                reminderTime: '21:30',
                reminderEnabled: true,
                onboardingCompleted: true,
              },
          overlay: 'NONE',
        })),

      setReminder: (time, enabled) =>
        set((state) => ({
          profile: state.profile
            ? { ...state.profile, reminderTime: time, reminderEnabled: enabled }
            : null,
        })),

      finishOnboardingToHome: () => {
        const state = get();
        const group = state.profile?.archetype || 'B';
        set({
          profile: state.profile
            ? { ...state.profile, onboardingCompleted: true }
            : {
                name: 'Bạn',
                archetype: group,
                scores: { sx: 10, sy: 15 },
                orientations: [...DEFAULT_ORIENTATIONS],
                reminderTime: '21:30',
                reminderEnabled: true,
                onboardingCompleted: true,
              },
          overlay: 'NONE',
          ob03EditOnly: false,
          ob06EditOnly: false,
          screen: 'HM.01',
        });
        trackClarityEvent('onboarding_done', { group });
      },

      openEditOrientationsFromProfile: () => {
        const current = get().profile?.orientations || DEFAULT_ORIENTATIONS;
        set({
          obOrientations: [...current],
          ob03EditOnly: true,
          screen: 'OB.03',
        });
      },

      saveOrientationsFromProfile: () => {
        const state = get();
        if (state.obOrientations.length < 3 || !state.profile) return;
        set({
          profile: {
            ...state.profile,
            orientations: [
              state.obOrientations[0],
              state.obOrientations[1],
              state.obOrientations[2],
            ],
          },
          ob03EditOnly: false,
          screen: 'PR.01',
        });
      },

      updateProfileOrientations: (nextOrientations, extraCustom = []) => {
        const state = get();
        if (!state.profile) return;
        const mergedCustom = Array.from(
          new Set(
            [...state.obCustomOrientations, ...extraCustom, ...nextOrientations].filter(
              (item) =>
                Boolean(item) &&
                !(ORIENTATION_SUGGESTIONS as readonly string[]).includes(item),
            ),
          ),
        );
        set({
          profile: {
            ...state.profile,
            orientations: nextOrientations,
          },
          obOrientations: [...nextOrientations],
          obCustomOrientations: mergedCustom,
        });
      },

      openReminderFromProfile: () => set({ ob06EditOnly: true, screen: 'OB.06' }),

      openNewFilter: () =>
        set({
          filterDraft: { ...INITIAL_FILTER_DRAFT },
          reframePrefetch: { key: '', status: 'idle', message: '' },
          overlay: 'NONE',
          screen: 'FL.01',
        }),

      openAddStepForGoal: (goalId, returnScreen = 'PL.01a') => {
        const goal = get().goals.find((g) => g.id === goalId);
        if (!goal) return;
        set({
          filterDraft: {
            intention: goal.title,
            detectedOrientation: goal.orientationTag || null,
            s1: 2,
            s2: 2,
            outcome: 'FL.03a',
            swapTargetId: null,
            addStepForGoalId: goalId,
          },
          activeGoalId: goalId,
          previousScreen: returnScreen,
          screen: 'FL.04',
        });
      },

      setFilterIntention: (text) =>
        set((state) => ({
          filterDraft: { ...state.filterDraft, intention: text.slice(0, 100) },
        })),

      setFilterDetectedOrientation: (orientation) =>
        set((state) => ({
          filterDraft: { ...state.filterDraft, detectedOrientation: orientation },
        })),

      setFilterSliders: (s1, s2) =>
        set((state) => ({
          filterDraft: { ...state.filterDraft, s1, s2 },
        })),

      confirmFilterSliders: () => {
        const state = get();
        const group = state.profile?.archetype || 'B';
        const activeCount = state.goals.filter((g) => g.status === 'active').length;
        const evaluated = evaluateFomoFilter({
          s1: state.filterDraft.s1,
          s2: state.filterDraft.s2,
          group,
          activeGoalsCount: activeCount,
        });
        set({
          filterDraft: {
            ...state.filterDraft,
            outcome: evaluated.outcome,
            swapTargetId: null,
          },
          screen: evaluated.outcome,
        });
        trackClarityEvent('filter_result_shown', { outcome: evaluated.outcome, group });
      },

      setReframePrefetch: (patch) =>
        set((state) => ({
          reframePrefetch: { ...state.reframePrefetch, ...patch },
        })),

      selectSwapTarget: (goalId) =>
        set((state) => ({
          filterDraft: { ...state.filterDraft, swapTargetId: goalId },
        })),

      vaultCurrentDraftGoal: () => {
        const state = get();
        const effectiveNow = Date.now() + state.demoTimeOffsetMs;
        const title = state.filterDraft.intention.trim() || 'Ý định mới chưa đặt tên';
        const newGoal: GoalItem = {
          id: `goal-${Date.now()}`,
          title,
          orientationTag:
            state.filterDraft.detectedOrientation ||
            state.profile?.orientations[0] ||
            DEFAULT_ORIENTATIONS[0],
          status: 'vaulted_72h',
          createdAt: effectiveNow,
          vaultedAt: effectiveNow,
          unlockAt: effectiveNow + 72 * 3600 * 1000,
          filterSnapshot: { s1: state.filterDraft.s1, s2: state.filterDraft.s2 },
          roadmapStatus: 'idle',
          phases: buildFallbackPhases({
            goalTitle: title,
            baseTs: effectiveNow,
            labelMode: 'fallback',
          }),
        };
        set({
          goals: [newGoal, ...state.goals],
          cooledFomoCount: state.cooledFomoCount + 1,
          filterDraft: { ...INITIAL_FILTER_DRAFT },
          screen: 'PL.01b',
        });
        trackClarityEvent('stored_72h', { source: 'filter_flow' });
      },

      applyGoalRoadmap: (goalId, phases, status) =>
        set((state) => ({
          goals: state.goals.map((g) => {
            if (g.id !== goalId) return g;
            // Lock state if already settled to fallback/ready to prevent late visual jump
            if (g.roadmapStatus === 'fallback' || g.roadmapStatus === 'ready') return g;
            const currentActive = getActivePhase(g);
            const firstUserStep = currentActive.steps[0];
            // Preserve Step 1 status & user edits even if AI resolves slightly later
            const syncedPhases = phases.map((ph, idx) => {
              if (idx === 0 && firstUserStep) {
                const restSteps = ph.steps.slice(1);
                return {
                  ...ph,
                  status: currentActive.status,
                  unlockedReward: currentActive.unlockedReward,
                  reflectionMood: currentActive.reflectionMood,
                  steps: [firstUserStep, ...restSteps],
                };
              }
              return ph;
            });
            return {
              ...g,
              phases: syncedPhases,
              roadmapStatus: status,
            };
          }),
        })),

      saveMicrostepAndGoal: ({ stepTitle, durationLabel, scheduleLabel, orientationTag }) => {
        const state = get();
        const effectiveNow = Date.now() + state.demoTimeOffsetMs;
        const cleanStepTitle = stepTitle.trim();
        if (!cleanStepTitle) return;

        const targetAddId = state.filterDraft.addStepForGoalId;
        const returnToDetail = Boolean(targetAddId && state.previousScreen === 'PL.02');
        const newStep = {
          id: `step-${Date.now()}`,
          title: cleanStepTitle,
          durationLabel,
          scheduleLabel,
          done: false,
        };

        let nextGoals = state.goals.map(ensureGoalPhases);
        let nextCooled = state.cooledFomoCount;

        if (targetAddId) {
          nextGoals = nextGoals.map((g) => {
            if (g.id !== targetAddId) return g;
            const active = getActivePhase(g);
            return {
              ...g,
              phases: g.phases.map((p) =>
                p.index === active.index ? { ...p, steps: [...p.steps, newStep] } : p,
              ),
            };
          });

          set({
            goals: nextGoals,
            filterDraft: { ...INITIAL_FILTER_DRAFT },
            previousScreen: null,
            screen: returnToDetail ? 'PL.02' : 'PL.01a',
            activeGoalId: targetAddId,
          });
          trackClarityEvent('microstep_saved', { duration: durationLabel });
          return;
        }

        if (state.filterDraft.swapTargetId) {
          nextGoals = nextGoals.map((g) =>
            g.id === state.filterDraft.swapTargetId
              ? {
                  ...g,
                  status: 'vaulted_72h' as const,
                  vaultedAt: effectiveNow,
                  unlockAt: effectiveNow + 72 * 3600 * 1000,
                }
              : g,
          );
          nextCooled += 1;
          trackClarityEvent('stored_72h', { source: 'swap_in' });
        }

        const goalTitle = state.filterDraft.intention.trim() || 'Mục tiêu mới';
        const newGoalId = `goal-${Date.now()}`;
        const initialPhases = buildFallbackPhases({
          goalTitle,
          firstStepTitle: cleanStepTitle,
          durationLabel,
          scheduleLabel,
          baseTs: effectiveNow,
          labelMode: 'fallback',
        });

        const newGoal: GoalItem = {
          id: newGoalId,
          title: goalTitle,
          orientationTag,
          status: 'active',
          createdAt: effectiveNow,
          filterSnapshot: { s1: state.filterDraft.s1, s2: state.filterDraft.s2 },
          phases: initialPhases,
          roadmapStatus: 'loading',
        };

        nextGoals = [newGoal, ...nextGoals];

        set({
          goals: nextGoals,
          cooledFomoCount: nextCooled,
          activeGoalId: newGoalId,
          filterDraft: { ...INITIAL_FILTER_DRAFT },
          previousScreen: null,
          screen: 'PL.01a',
        });
        trackClarityEvent('microstep_saved', { duration: durationLabel });

        runBackgroundRoadmapFetch({
          goalId: newGoalId,
          goalTitle,
          firstStepTitle: cleanStepTitle,
          durationLabel,
          scheduleLabel,
          archetype: state.profile?.archetype || 'B',
          orientationTag,
          fallbackPhases: initialPhases,
          applyRoadmap: get().applyGoalRoadmap,
        });
      },

      confirmExitFilterFlow: () =>
        set({
          overlay: 'NONE',
          filterDraft: { ...INITIAL_FILTER_DRAFT },
          screen: 'HM.01',
        }),

      openGoalDetail: (goalId) =>
        set((state) => ({
          activeGoalId: goalId,
          previousScreen: state.screen === 'PL.02' ? state.previousScreen : state.screen,
          screen: 'PL.02',
          toastUndo: null,
        })),

      openPhaseComplete: (goalId, phaseIndex) =>
        set((state) => ({
          activeGoalId: goalId,
          phaseCompleteModal: { goalId, phaseIndex },
          overlay: 'PP.03',
          goals: state.goals.map((raw) => {
            if (raw.id !== goalId) return raw;
            const safe = ensureGoalPhases(raw);
            return {
              ...safe,
              phases: safe.phases.map((p) =>
                p.index === phaseIndex ? { ...p, unlockedReward: true } : p,
              ),
            };
          }),
        })),

      openGoalComplete: (goalId) =>
        set((state) => ({
          activeGoalId: goalId,
          goalCompleteId: goalId,
          screen: 'PL.03',
          overlay: 'NONE',
          phaseCompleteModal: null,
          rewardDetailModal: null,
          toastUndo: null,
          goals: state.goals.map((raw) => {
            if (raw.id !== goalId) return raw;
            const safe = ensureGoalPhases(raw);
            return {
              ...safe,
              status: 'completed' as const,
              phases: safe.phases.map((p) =>
                p.index === 3
                  ? { ...p, status: 'completed' as const, unlockedReward: true }
                  : { ...p, status: 'completed' as const },
              ),
            };
          }),
        })),

      openRewardsList: () =>
        set({
          overlay: 'REWARDS_LIST',
          rewardDetailReturnOverlay: 'NONE',
        }),

      openRewardDetail: (goalId, phaseIndex, returnTo = 'NONE') =>
        set({
          activeGoalId: goalId,
          rewardDetailModal: { goalId, phaseIndex },
          rewardDetailReturnOverlay: returnTo,
          overlay: 'REWARD_DETAIL',
        }),

      closeRewardDetail: () =>
        set((state) => {
          const ret = state.rewardDetailReturnOverlay;
          if (ret === 'REWARDS_LIST') {
            return { overlay: 'REWARDS_LIST', rewardDetailModal: null, rewardDetailReturnOverlay: 'NONE' };
          }
          if (ret === 'PP.03' && state.phaseCompleteModal) {
            return { overlay: 'PP.03', rewardDetailModal: null, rewardDetailReturnOverlay: 'NONE' };
          }
          if (ret === 'PL.03_TO_PLAN') {
            return {
              overlay: 'NONE',
              rewardDetailModal: null,
              phaseCompleteModal: null,
              goalCompleteId: null,
              rewardDetailReturnOverlay: 'NONE',
              screen: 'PL.01a',
            };
          }
          return {
            overlay: 'NONE',
            rewardDetailModal: null,
            phaseCompleteModal: null,
            rewardDetailReturnOverlay: 'NONE',
          };
        }),

      setPhaseReflectionMood: (goalId, phaseIndex, mood) =>
        set((state) => ({
          goals: state.goals.map((g) => {
            if (g.id !== goalId) return g;
            const safe = ensureGoalPhases(g);
            return {
              ...safe,
              phases: safe.phases.map((p) =>
                p.index === phaseIndex ? { ...p, reflectionMood: mood } : p,
              ),
            };
          }),
        })),

      advanceToNextPhase: (goalId, phaseIndex) => {
        const isFinalPhase = phaseIndex === 3;
        set((state) => ({
          goals: state.goals.map((g) => {
            if (g.id !== goalId) return g;
            const safe = ensureGoalPhases(g);
            const nextPhases = safe.phases.map((p) => {
              if (p.index === phaseIndex) {
                return { ...p, status: 'completed' as const, unlockedReward: true };
              }
              if (!isFinalPhase && p.index === phaseIndex + 1) {
                return { ...p, status: 'active' as const };
              }
              return p;
            });
            return {
              ...safe,
              status: isFinalPhase ? ('completed' as const) : safe.status,
              phases: nextPhases,
            };
          }),
          overlay: 'NONE',
          phaseCompleteModal: null,
          screen: isFinalPhase ? 'PL.01a' : 'PL.02',
          toastUndo: isFinalPhase
            ? {
                kind: 'info',
                message: 'Đã hoàn thành cả 3 chặng mục tiêu · Mở thêm 1 chỗ trống!',
                durationMs: 4000,
                expiresAt: Date.now() + 4000,
              }
            : null,
        }));
      },

      stayInCurrentPhase: (goalId, phaseIndex) =>
        set((state) => ({
          goals: state.goals.map((g) => {
            if (g.id !== goalId) return g;
            const safe = ensureGoalPhases(g);
            return {
              ...safe,
              phases: safe.phases.map((p) =>
                p.index === phaseIndex ? { ...p, unlockedReward: true } : p,
              ),
            };
          }),
          overlay: 'NONE',
          phaseCompleteModal: null,
        })),

      toggleMicrostepDone: (goalId, stepId, opts) => {
        const state = get();
        const effectiveNow = Date.now() + state.demoTimeOffsetMs;
        let phaseJustCompleted = false;
        let completedPhaseIdx: 1 | 2 | 3 | undefined;

        const nextGoals = state.goals.map((rawGoal) => {
          if (rawGoal.id !== goalId) return rawGoal;
          const g = ensureGoalPhases(rawGoal);
          const nextPhases = g.phases.map((phase) => {
            const hasStep = phase.steps.some((s) => s.id === stepId);
            if (!hasStep) return phase;
            const prevAllDone = phase.steps.length > 0 && phase.steps.every((s) => s.done);
            const nextSteps = phase.steps.map((s) =>
              s.id !== stepId
                ? s
                : {
                    ...s,
                    done: !s.done,
                    completedAt: !s.done ? effectiveNow : undefined,
                    scheduleLabel: !s.done
                      ? 'Đã xong'
                      : s.scheduleLabel === 'Đã xong'
                        ? 'Hôm nay'
                        : s.scheduleLabel,
                  },
            );
            const nextAllDone = nextSteps.length > 0 && nextSteps.every((s) => s.done);
            if (!prevAllDone && nextAllDone && phase.status === 'active') {
              phaseJustCompleted = true;
              completedPhaseIdx = phase.index;
            }
            const toggledBack = prevAllDone && !nextAllDone;
            const nextUnlockedReward =
              phase.status === 'completed'
                ? true
                : toggledBack
                  ? false
                  : phase.unlockedReward || nextAllDone;
            return { ...phase, steps: nextSteps, unlockedReward: nextUnlockedReward };
          });
          return { ...g, phases: nextPhases };
        });

        set({ goals: nextGoals });

        if (phaseJustCompleted && completedPhaseIdx && completedPhaseIdx !== 3 && opts?.source !== 'PL.02') {
          set({
            toastUndo: {
              kind: 'phase_complete',
              message: `Đã xong Chặng ${completedPhaseIdx} · Mở hành trang ›`,
              actionLabel: 'Mở xem',
              goalId,
              phaseIndex: completedPhaseIdx,
              durationMs: 5000,
              expiresAt: Date.now() + 5000,
            },
          });
        }

        return { phaseJustCompleted, phaseIndex: completedPhaseIdx };
      },

      rescheduleMicrostep: (goalId, stepId, newScheduleLabel) =>
        set((state) => ({
          goals: state.goals.map((rawGoal) => {
            if (rawGoal.id !== goalId) return rawGoal;
            const g = ensureGoalPhases(rawGoal);
            return {
              ...g,
              phases: g.phases.map((p) => ({
                ...p,
                steps: p.steps.map((s) =>
                  s.id === stepId ? { ...s, scheduleLabel: newScheduleLabel } : s,
                ),
              })),
            };
          }),
        })),

      moveGoalToVault72h: (goalId) => {
        const state = get();
        const target = state.goals.find((g) => g.id === goalId);
        if (!target) return;
        const effectiveNow = Date.now() + state.demoTimeOffsetMs;
        set({
          goals: state.goals.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  status: 'vaulted_72h',
                  vaultedAt: effectiveNow,
                  unlockAt: effectiveNow + 72 * 3600 * 1000,
                }
              : g,
          ),
          screen: state.screen === 'PL.02' ? 'PL.01a' : state.screen,
          toastUndo: {
            kind: 'vault',
            goalId,
            title: target.title,
            message: 'Đã cất sang Kho 72 giờ',
            actionLabel: 'Hoàn tác',
            durationMs: 4000,
            expiresAt: Date.now() + 4000,
          },
        });
        trackClarityEvent('stored_72h', { source: 'plan_active' });
      },

      handleToastAction: () =>
        set((state) => {
          const toast = state.toastUndo;
          if (!toast) return {};
          if (toast.kind === 'vault' && toast.goalId) {
            return {
              goals: state.goals.map((g) =>
                g.id === toast.goalId
                  ? { ...g, status: 'active', vaultedAt: undefined, unlockAt: undefined }
                  : g,
              ),
              toastUndo: null,
            };
          }
          if (toast.kind === 'release_vault' && toast.goalId) {
            return {
              goals: state.goals.map((g) =>
                g.id === toast.goalId ? { ...g, status: 'vaulted_72h' } : g,
              ),
              cooledFomoCount: Math.max(0, state.cooledFomoCount - 1),
              toastUndo: null,
            };
          }
          if (toast.kind === 'rest' && toast.dateISO) {
            return {
              restDays: state.restDays.filter((r) => r.dateISO !== toast.dateISO),
              toastUndo: null,
            };
          }
          if (toast.kind === 'phase_complete' && toast.goalId && toast.phaseIndex) {
            return {
              activeGoalId: toast.goalId,
              screen: 'PL.02',
              previousScreen: state.screen === 'PL.02' ? state.previousScreen : state.screen,
              phaseCompleteModal: { goalId: toast.goalId, phaseIndex: toast.phaseIndex },
              overlay: 'PP.03',
              toastUndo: null,
            };
          }
          return { toastUndo: null };
        }),

      undoMoveToVault: () => get().handleToastAction(),

      dismissToastUndo: () => set({ toastUndo: null }),

      releaseVaultedGoal: (goalId) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === goalId ? { ...g, status: 'released' } : g,
          ),
          cooledFomoCount: state.cooledFomoCount + 1,
          toastUndo: {
            kind: 'release_vault',
            goalId,
            message: 'Đã bỏ qua ý định này · Đầu óc nhẹ hơn rồi nhé',
            actionLabel: 'Hoàn tác',
            durationMs: 4000,
            expiresAt: Date.now() + 4000,
          },
        })),

      restoreVaultedGoal: (goalId) => {
        const state = get();
        const group = state.profile?.archetype || 'B';
        const maxSlots = ARCHETYPES[group].maxSlots;
        const activeCount = state.goals.filter((g) => g.status === 'active').length;
        const target = state.goals.find((g) => g.id === goalId);
        if (!target) return;

        if (activeCount >= maxSlots) {
          set({
            filterDraft: {
              intention: target.title,
              detectedOrientation: target.orientationTag || null,
              s1: 2,
              s2: 2,
              outcome: 'FL.03c',
              swapTargetId: null,
              addStepForGoalId: null,
            },
            goals: state.goals.filter((g) => g.id !== goalId),
            screen: 'FL.03c',
          });
          return;
        }

        const effectiveNow = Date.now() + state.demoTimeOffsetMs;
        const safeTarget = ensureGoalPhases(target);
        const shouldGenerateAi =
          safeTarget.roadmapStatus !== 'ready' && safeTarget.roadmapStatus !== 'loading';

        const basePhases =
          safeTarget.phases.length === 3
            ? safeTarget.phases
            : buildFallbackPhases({
                goalTitle: safeTarget.title,
                durationLabel: ARCHETYPES[group].defaultDuration,
                baseTs: effectiveNow,
                labelMode: 'fallback',
              });

        set({
          goals: state.goals.map((raw) => {
            if (raw.id !== goalId) return raw;
            return {
              ...safeTarget,
              status: 'active',
              vaultedAt: undefined,
              unlockAt: undefined,
              roadmapStatus: shouldGenerateAi ? 'loading' : safeTarget.roadmapStatus,
              phases: basePhases,
            };
          }),
          screen: 'PL.01a',
        });

        if (shouldGenerateAi) {
          const step0 = basePhases[0]?.steps[0];
          runBackgroundRoadmapFetch({
            goalId: safeTarget.id,
            goalTitle: safeTarget.title,
            firstStepTitle: step0?.title || `Khởi động nhẹ ${safeTarget.title}`,
            durationLabel: step0?.durationLabel || ARCHETYPES[group].defaultDuration,
            scheduleLabel: step0?.scheduleLabel || 'Hôm nay',
            archetype: group,
            orientationTag: safeTarget.orientationTag,
            fallbackPhases: basePhases,
            applyRoadmap: get().applyGoalRoadmap,
          });
        }
      },

      logRestDayToday: () => {
        const state = get();
        const effectiveNow = Date.now() + state.demoTimeOffsetMs;
        const iso = todayISO(effectiveNow);
        if (state.restDays.some((r) => r.dateISO === iso)) {
          set({
            toastUndo: {
              kind: 'rest_already',
              message: 'Hôm nay bạn đã chọn Ngày nghỉ hợp lệ rồi nhé',
              durationMs: 2500,
              expiresAt: Date.now() + 2500,
            },
          });
          return false;
        }
        set({
          restDays: [...state.restDays, { dateISO: iso, createdAt: effectiveNow }],
          toastUndo: {
            kind: 'rest',
            dateISO: iso,
            message: 'Đã ghi nhận Ngày nghỉ hợp lệ · Hôm nay cứ nghỉ nhé',
            actionLabel: 'Hoàn tác',
            durationMs: 4000,
            expiresAt: Date.now() + 4000,
          },
        });
        trackClarityEvent('rest_day_clicked');
        return true;
      },

      setReflectCache: (hash, summary, source) =>
        set((state) => ({
          reflectCache: { ...state.reflectCache, [hash]: { summary, source } },
        })),

      loadMinhAnhDemo: () => {
        muteClarityForDemo();
        const seed = createMinhAnhDemoState(Date.now());
        set({
          ...seed,
          demoBadgeVisible: true,
          overlay: 'NONE',
          screen: 'HM.01',
          previousScreen: null,
          activeGoalId: seed.goals[0]?.id || null,
          goalCompleteId: null,
          phaseCompleteModal: null,
          rewardDetailModal: null,
          toastUndo: null,
          filterDraft: { ...INITIAL_FILTER_DRAFT },
        });
      },

      triggerDemoGoalComplete: () => {
        muteClarityForDemo();
        const state = get();
        const effectiveNow = Date.now() + state.demoTimeOffsetMs;
        const seed =
          state.profile && state.goals.length > 0
            ? null
            : createMinhAnhDemoState(effectiveNow);
        const baseProfile = state.profile || seed!.profile;
        const baseGoals = (state.goals.length > 0 ? state.goals : seed!.goals).map(ensureGoalPhases);

        const targetGoal =
          baseGoals.find((g) => g.id === 'goal-english-work') ||
          baseGoals.find((g) => g.status === 'completed') ||
          baseGoals.find((g) => g.status === 'active') ||
          baseGoals[0];

        if (!targetGoal) return;

        const completedGoals = baseGoals.map((g) => {
          if (g.id !== targetGoal.id) return g;
          return {
            ...g,
            status: 'completed' as const,
            phases: g.phases.map((p) => ({
              ...p,
              status: 'completed' as const,
              unlockedReward: true,
              steps: p.steps.map((s) => ({
                ...s,
                done: true,
                completedAt: s.completedAt || effectiveNow,
              })),
            })),
          };
        });

        set({
          profile: baseProfile,
          goals: completedGoals,
          ...(seed
            ? {
                restDays: seed.restDays,
                cooledFomoCount: seed.cooledFomoCount,
                demoTimeOffsetMs: seed.demoTimeOffsetMs,
              }
            : {}),
          demoBadgeVisible: true,
          overlay: 'NONE',
          previousScreen: 'PL.01a',
          activeGoalId: targetGoal.id,
          goalCompleteId: targetGoal.id,
          phaseCompleteModal: null,
          rewardDetailModal: null,
          toastUndo: null,
          screen: 'PL.03',
        });
      },

      fastForward72h: () => {
        muteClarityForDemo();
        set((state) => ({
          demoTimeOffsetMs: state.demoTimeOffsetMs + 72 * 3600 * 1000,
          demoBadgeVisible: true,
          overlay: 'NONE',
        }));
      },

      resetAll: () => {
        unmuteClarityIfRegularReset();
        set({
          profile: null,
          goals: [],
          restDays: [],
          cooledFomoCount: 0,
          demoTimeOffsetMs: 0,
          screen: 'OB.01',
          previousScreen: null,
          overlay: 'NONE',
          activeGoalId: null,
          goalCompleteId: null,
          phaseCompleteModal: null,
          rewardDetailModal: null,
          toastUndo: null,
          obQuestionIdx: 0,
          obAnswers: {},
          obOrientations: [...DEFAULT_ORIENTATIONS],
          obCustomOrientations: [],
          ob03EditOnly: false,
          ob06EditOnly: false,
          filterDraft: { ...INITIAL_FILTER_DRAFT },
          reframePrefetch: { key: '', status: 'idle', message: '' },
          reflectCache: {},
        });
      },
    }),
    {
      name: 'jomo-app-v3',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        profile: state.profile,
        goals: state.goals,
        restDays: state.restDays,
        cooledFomoCount: state.cooledFomoCount,
        demoTimeOffsetMs: state.demoTimeOffsetMs,
        reflectCache: state.reflectCache,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        state.setHasHydrated(true);
        if (Array.isArray(state.goals) && state.goals.length > 0) {
          useJomoStore.setState({ goals: state.goals.map(ensureGoalPhases) });
        }
        if (state.profile?.onboardingCompleted && state.screen === 'OB.01') {
          state.navigate('HM.01');
        }
      },
    },
  ),
);
