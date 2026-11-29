export const MOTION_PRESETS = {
  // Low-bounce / critically damped (stiffness 280–320, damping 26–30)
  springTactile: { type: 'spring' as const, stiffness: 320, damping: 28, mass: 0.9 },
  springHeroMorph: { type: 'spring' as const, stiffness: 280, damping: 28, mass: 1 },
  springSheet: { type: 'spring' as const, stiffness: 300, damping: 30, mass: 1 },
  easeCalm: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const },
  easeQuestion: { duration: 0.18, ease: [0.22, 1, 0.36, 1] as const },
} as const;
