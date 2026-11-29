'use client';

import React, { useEffect } from 'react';
import { muteClarityForDemo } from '@/lib/clarity';
import { useJomoStore } from '@/store/useJomoStore';
import { OnboardingFlow, SharedOnboardingSheets } from '@/components/flows/OnboardingFlow';
import { FilterFlow } from '@/components/flows/FilterFlow';
import { MainLoopFlow } from '@/components/flows/MainLoopFlow';
import { GoalDetailFlow } from '@/components/flows/GoalDetailFlow';
import { GoalCompleteFlow } from '@/components/flows/GoalCompleteFlow';
import { ProfileFlow } from '@/components/flows/ProfileFlow';
import { DemoSheet } from '@/components/ui/DemoSheet';
import { ModalExitConfirm, ToastUndo } from '@/components/ui/Overlays';
import { PhaseCompleteSheet } from '@/components/ui/PhaseCompleteSheet';

export function JomoAppShell() {
  const screen = useJomoStore((s) => s.screen);
  const profile = useJomoStore((s) => s.profile);
  const backdropMode = useJomoStore((s) => s.backdropMode);
  const demoBadgeVisible = useJomoStore((s) => s.demoBadgeVisible);
  const openOverlay = useJomoStore((s) => s.openOverlay);
  const setBackdropMode = useJomoStore((s) => s.setBackdropMode);
  const setDemoBadgeVisible = useJomoStore((s) => s.setDemoBadgeVisible);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('backdrop') === 'dark') {
      setBackdropMode('dark');
    }
    if (params.get('demo') === '1') {
      muteClarityForDemo();
      setDemoBadgeVisible(true);
    }
  }, [setBackdropMode, setDemoBadgeVisible]);

  const activeArchetype = profile?.archetype || 'B';
  const isFlow1 = screen.startsWith('OB.');
  const isFlow2 = screen.startsWith('FL.');
  const isGoalDetail = screen === 'PL.02';
  const isGoalComplete = screen === 'PL.03';
  const isFlow3 = screen === 'HM.01' || screen === 'PL.01a' || screen === 'PL.01b';
  const isFlow4 = screen === 'PR.01';

  return (
    <div
      className={`min-h-[100dvh] w-full transition-colors duration-200 ${
        backdropMode === 'dark' ? 'bg-[#181716]' : 'bg-[var(--bg-canvas)] sm:bg-[#F2F2F1]'
      }`}
    >
      <div
        data-archetype={activeArchetype}
        data-clarity-unmask="true"
        className="relative mx-auto min-h-[100dvh] w-full max-w-[412px] overflow-x-hidden bg-[var(--bg-canvas)] sm:border-x sm:border-[#EBEBEA] sm:shadow-[0_12px_40px_rgba(24,23,22,0.08)]"
      >
        {demoBadgeVisible && (
          <button
            type="button"
            onClick={() => openOverlay('DEMO')}
            className="t-caption fixed bottom-20 right-3 z-40 rounded-full border border-[var(--border-subtle)] bg-[#181716]/85 px-3 py-1.5 text-white shadow-[var(--shadow-floating)] backdrop-blur-md"
          >
            Demo
          </button>
        )}

        {isFlow1 && <OnboardingFlow />}
        {isFlow2 && <FilterFlow />}
        {isFlow3 && <MainLoopFlow />}
        {isGoalDetail && <GoalDetailFlow />}
        {isGoalComplete && <GoalCompleteFlow />}
        {isFlow4 && <ProfileFlow />}

        <SharedOnboardingSheets />
        <DemoSheet />
        <ModalExitConfirm />
        <PhaseCompleteSheet />
        <ToastUndo />
      </div>
    </div>
  );
}
