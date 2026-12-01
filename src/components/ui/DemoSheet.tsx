'use client';

import React from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { useJomoStore } from '@/store/useJomoStore';

export function DemoSheet() {
  const overlay = useJomoStore((s) => s.overlay);
  const closeOverlay = useJomoStore((s) => s.closeOverlay);
  const backdropMode = useJomoStore((s) => s.backdropMode);
  const setBackdropMode = useJomoStore((s) => s.setBackdropMode);
  const loadMinhAnhDemo = useJomoStore((s) => s.loadMinhAnhDemo);
  const triggerDemoGoalComplete = useJomoStore((s) => s.triggerDemoGoalComplete);
  const fastForward72h = useJomoStore((s) => s.fastForward72h);
  const resetAll = useJomoStore((s) => s.resetAll);
  const demoTimeOffsetMs = useJomoStore((s) => s.demoTimeOffsetMs);

  const offsetHours = Math.round(demoTimeOffsetMs / (3600 * 1000));

  return (
    <BottomSheet
      open={overlay === 'DEMO'}
      onClose={closeOverlay}
      title="Chế độ Demo thuyết trình"
      subtitle="Phiên hiện tại đã tạm ngắt Microsoft Clarity để giữ sạch số liệu Usability Testing."
    >
      <div className="space-y-3 pt-1">
        <Button hierarchy="primary" fullWidth onClick={loadMinhAnhDemo}>
          Nạp dữ liệu mẫu Minh Anh (Nhóm B)
        </Button>

        <Button hierarchy="secondary" fullWidth onClick={fastForward72h}>
          Tua nhanh +72 giờ ({offsetHours > 0 ? `+${offsetHours}h` : 'hiện tại'})
        </Button>

        <Button hierarchy="secondary" fullWidth onClick={triggerDemoGoalComplete}>
          Màn chúc mừng (Xong Chặng 3)
        </Button>

        <Button
          hierarchy="secondary"
          fullWidth
          onClick={() => setBackdropMode(backdropMode === 'warm' ? 'dark' : 'warm')}
        >
          Nền Desktop: {backdropMode === 'warm' ? 'Sáng sạch (#F2F2F1)' : 'Tối máy chiếu (#181716)'}
        </Button>

        <Button hierarchy="ghost" fullWidth onClick={resetAll}>
          Reset về trạng thái ban đầu (OB.01)
        </Button>
      </div>
    </BottomSheet>
  );
}
