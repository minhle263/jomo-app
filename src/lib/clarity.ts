'use client';

export type ClarityEventName =
  | 'onboarding_done'
  | 'filter_result_shown'
  | 'microstep_saved'
  | 'stored_72h'
  | 'rest_day_clicked'
  | 'ai_microstep_edited'
  | 'ai_fallback_triggered'
  | 'edit_priorities_inplace';

declare global {
  interface Window {
    clarity?: (...args: unknown[]) => void;
  }
}

const DEMO_SESSION_KEY = 'jomo_demo_mode';
let clarityMutedInRuntime = false;

export function isDemoSessionActive(): boolean {
  if (clarityMutedInRuntime) return true;
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('demo') === '1') {
      window.sessionStorage.setItem(DEMO_SESSION_KEY, '1');
      clarityMutedInRuntime = true;
      return true;
    }
    return window.sessionStorage.getItem(DEMO_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function muteClarityForDemo(): void {
  clarityMutedInRuntime = true;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(DEMO_SESSION_KEY, '1');
    if (typeof window.clarity === 'function') {
      window.clarity('consent', false);
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function unmuteClarityIfRegularReset(): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('demo') === '1') return;
    clarityMutedInRuntime = false;
    window.sessionStorage.removeItem(DEMO_SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function trackClarityEvent(
  eventName: ClarityEventName,
  tags?: Record<string, string>,
): void {
  if (typeof window === 'undefined') return;
  if (isDemoSessionActive()) return;
  if (typeof window.clarity !== 'function') return;

  try {
    if (tags) {
      for (const [key, value] of Object.entries(tags)) {
        window.clarity('set', key, value);
      }
    }
    window.clarity('event', eventName);
  } catch {
    // Never let analytics throw into user flow
  }
}
