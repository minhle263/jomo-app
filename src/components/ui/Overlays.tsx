'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { MOTION_PRESETS } from '@/lib/motion';
import { useJomoStore } from '@/store/useJomoStore';

export function ModalExitConfirm() {
  const overlay = useJomoStore((s) => s.overlay);
  const closeOverlay = useJomoStore((s) => s.closeOverlay);
  const confirmExitFilterFlow = useJomoStore((s) => s.confirmExitFilterFlow);
  const open = overlay === 'PP.02';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 mx-auto flex max-w-[412px] items-center justify-center px-5">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeOverlay}
            className="absolute inset-0 bg-[var(--bg-scrim)]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={MOTION_PRESETS.springSheet}
            className="relative z-10 w-full rounded-[24px] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-floating)]"
          >
            <h3 className="t-heading-2 text-center text-[var(--text-primary)]">Dừng lại ở đây nhé?</h3>
            <p className="t-body mt-2 text-center text-[var(--text-secondary)]">
              Ý định bạn vừa ghi sẽ chưa được lưu lại. Bạn luôn có thể mở ra lọc lại bất cứ lúc nào thấy thoải mái.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Button hierarchy="primary" fullWidth onClick={closeOverlay}>
                Ở lại làm tiếp
              </Button>
              <Button hierarchy="secondary" fullWidth onClick={confirmExitFilterFlow}>
                Thoát, để lúc khác
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ToastUndo() {
  const toastUndo = useJomoStore((s) => s.toastUndo);
  const handleToastAction = useJomoStore((s) => s.handleToastAction);
  const dismissToastUndo = useJomoStore((s) => s.dismissToastUndo);
  const [tickKey, setTickKey] = useState(0);

  useEffect(() => {
    if (!toastUndo) return;
    setTickKey((k) => k + 1);
    const msLeft = Math.max(0, toastUndo.expiresAt - Date.now());
    const timer = setTimeout(() => {
      dismissToastUndo();
    }, msLeft);
    return () => clearTimeout(timer);
  }, [toastUndo, dismissToastUndo]);

  const durationSec = Math.max(1, Math.round((toastUndo?.durationMs ?? 4000) / 100) / 10);

  return (
    <AnimatePresence>
      {toastUndo && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(86px+env(safe-area-inset-bottom))] z-40 mx-auto max-w-[412px] px-5">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={MOTION_PRESETS.easeCalm}
            className="pointer-events-auto relative overflow-hidden rounded-[20px] bg-[#181716] px-5 py-3.5 text-[#FFFFFF] shadow-[var(--shadow-floating)]"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="t-body-sm text-[#FFFFFF]">{toastUndo.message}</span>
              {toastUndo.actionLabel && (
                <button
                  type="button"
                  onClick={handleToastAction}
                  className="t-label-control shrink-0 whitespace-nowrap text-[#F2C9A0] hover:opacity-85"
                >
                  {toastUndo.actionLabel}
                </button>
              )}
            </div>
            <motion.div
              key={tickKey}
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: durationSec, ease: 'linear' }}
              style={{ transformOrigin: 'left center' }}
              className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F2C9A0]/60"
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
