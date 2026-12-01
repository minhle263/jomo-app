import { getAllGoalSteps, type AppState, type ArchetypeId } from '@/data/jomo-data';

export type FilterOutcome = 'FL.03a' | 'FL.03b' | 'FL.03c';
export type PreviewTone = 'Positive' | 'Neutral' | 'Calm72h';

export function classifyArchetype(sx: number, sy: number): {
  group: ArchetypeId;
  isBorderline: boolean;
  highPaceWarning: boolean;
} {
  const xInternal = sx >= 13;
  const yDriving = sy >= 13;
  const group: ArchetypeId =
    !xInternal && !yDriving ? 'A' : !xInternal && yDriving ? 'B' : xInternal && !yDriving ? 'C' : 'D';

  const isBorderline = (sx >= 12 && sx <= 13) || (sy >= 12 && sy <= 13);
  const highPaceWarning = group === 'D' && sy >= 17;
  return { group, isBorderline, highPaceWarning };
}

export function getMaxSlots(group: ArchetypeId): 2 | 3 {
  return group === 'A' || group === 'B' ? 2 : 3;
}

export function evaluateFomoFilter(params: {
  s1: 1 | 2 | 3 | 4 | 5;
  s2: 1 | 2 | 3 | 4 | 5;
  group: ArchetypeId;
  activeGoalsCount: number;
}): { outcome: FilterOutcome; previewTone: PreviewTone } {
  const { s1, s2, group, activeGoalsCount } = params;
  const maxSlots = getMaxSlots(group);

  const shouldCoolDown =
    s1 >= 4 || s2 >= 4 || ((group === 'A' || group === 'B') && s1 === 3);

  if (shouldCoolDown) {
    return { outcome: 'FL.03b', previewTone: 'Calm72h' };
  }
  if (activeGoalsCount >= maxSlots) {
    return { outcome: 'FL.03c', previewTone: 'Neutral' };
  }
  return { outcome: 'FL.03a', previewTone: 'Positive' };
}

export function getSlider1Meta(s1: 1 | 2 | 3 | 4 | 5): { label: string; tone: PreviewTone } {
  if (s1 <= 2) return { label: 'Khá tự thân', tone: 'Positive' };
  if (s1 === 3) return { label: 'Nửa này nửa kia', tone: 'Neutral' };
  if (s1 === 4) return { label: 'Hơi cuốn theo', tone: 'Calm72h' };
  return { label: 'Dễ bị FOMO', tone: 'Calm72h' };
}

export function getSlider2Meta(s2: 1 | 2 | 3 | 4 | 5): { label: string; tone: PreviewTone } {
  if (s2 <= 2) return { label: 'Còn thoáng', tone: 'Positive' };
  if (s2 === 3) return { label: 'Vừa phải', tone: 'Neutral' };
  if (s2 === 4) return { label: 'Khá dày', tone: 'Calm72h' };
  return { label: 'Rất dày', tone: 'Calm72h' };
}

export function formatRemaining72h(unlockAt: number | undefined, effectiveNow: number): {
  unlocked: boolean;
  remainingHours: number;
  badgeText: string;
} {
  if (!unlockAt || effectiveNow >= unlockAt) {
    return { unlocked: true, remainingHours: 0, badgeText: 'ĐÃ QUA 72 GIỜ · SẴN SÀNG CHỌN LẠI' };
  }
  const remainingHours = Math.max(1, Math.ceil((unlockAt - effectiveNow) / (3600 * 1000)));
  return { unlocked: false, remainingHours, badgeText: `ĐANG HẠ NHIỆT · CÒN ${remainingHours} GIỜ` };
}

export function todayISO(ts: number = Date.now()): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getCompletedPhasesCount(goals: AppState['goals']): number {
  return goals.reduce(
    (sum, g) => sum + (Array.isArray(g.phases) ? g.phases.filter((p) => p.status === 'completed').length : 0),
    0,
  );
}

export function getMetricsHash(state: Pick<AppState, 'goals' | 'cooledFomoCount' | 'profile'>): string {
  const completedSteps = state.goals.reduce(
    (sum, g) => sum + getAllGoalSteps(g).filter((s) => s.done).length,
    0,
  );
  const completedPhases = getCompletedPhasesCount(state.goals);
  const group = state.profile?.archetype || 'B';
  return `${group}|${completedSteps}|${state.cooledFomoCount}|${completedPhases}`;
}
