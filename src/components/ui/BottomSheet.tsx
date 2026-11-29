'use client';

import React from 'react';
import { AnimatePresence, motion, useDragControls } from 'motion/react';
import { IconClose } from '@/components/ui/Icons';
import { MOTION_PRESETS } from '@/lib/motion';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function BottomSheet({ open, onClose, title, subtitle, children }: BottomSheetProps) {
  const dragControls = useDragControls();

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 mx-auto flex max-w-[412px] items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[var(--bg-scrim)]"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={MOTION_PRESETS.springSheet}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 400) {
                onClose();
              }
            }}
            style={{ background: 'var(--surface-sheet-ambient-glow)' }}
            className="relative z-10 flex max-h-[88dvh] w-full flex-col rounded-t-[var(--radius-lg)] shadow-[var(--shadow-floating)]"
          >
            {/* Drag handle & Header ONLY initiate drag-to-dismiss so scrolling body never triggers accidental close */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="touch-none px-5 pt-3 pb-3"
            >
              <div className="mx-auto mb-4 h-1 w-9 rounded-full bg-[#D6D3CE]" />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="t-heading-2 text-[var(--text-primary)]">{title}</h2>
                  {subtitle && (
                    <p className="t-body-sm mt-1 text-left text-[var(--text-secondary)]">
                      {subtitle}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Đóng"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={onClose}
                  className="inline-flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:opacity-85"
                >
                  <IconClose size={18} />
                </button>
              </div>
            </div>

            <div className="no-scrollbar overflow-y-auto px-5 pb-[calc(24px+env(safe-area-inset-bottom))]">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
