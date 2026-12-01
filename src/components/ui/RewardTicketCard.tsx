import React from 'react';
import type { GoalPhaseReward } from '@/data/jomo-data';

interface RewardTicketCardProps {
  phaseIndex: 1 | 2 | 3;
  reward: GoalPhaseReward;
  unlocked: boolean;
  loading?: boolean;
  doneCount: number;
  totalSteps: number;
  notchBg?: string;
  kickerText?: string;
  footerLeftOverride?: string;
  footerRightOverride?: string;
  onPress: () => void;
}

function WarmGiftIllustration() {
  return (
    <div
      aria-hidden="true"
      className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-[14px] border border-[#F3DFC1]/90 bg-[#FFFDF9]/80 shadow-[0_2px_8px_rgba(180,83,9,0.08)]"
    >
      <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
        {/* Soft warm glow */}
        <circle cx="24" cy="25" r="18" fill="#FEF3C7" fillOpacity="0.65" />
        {/* Gift box base */}
        <rect
          x="10"
          y="21"
          width="28"
          height="19"
          rx="4"
          fill="#FBBF24"
          stroke="#B45309"
          strokeWidth="1.6"
        />
        {/* Vertical ribbon */}
        <rect x="21" y="21" width="6" height="19" fill="#EA580C" />
        {/* Gift lid */}
        <rect
          x="8"
          y="15"
          width="32"
          height="7"
          rx="3"
          fill="#FDE68A"
          stroke="#B45309"
          strokeWidth="1.6"
        />
        <rect x="21" y="15" width="6" height="7" fill="#D97706" />
        {/* Warm bow loops */}
        <path
          d="M24 15C24 15 16.5 15 15.5 11C14.7 8 17.5 6.5 20 8C22.2 9.3 24 15 24 15Z"
          fill="#FDBA74"
          stroke="#B45309"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M24 15C24 15 31.5 15 32.5 11C33.3 8 30.5 6.5 28 8C25.8 9.3 24 15 24 15Z"
          fill="#FB923C"
          stroke="#B45309"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Subtle warm sparkle accents */}
        <circle cx="38" cy="10" r="1.6" fill="#D97706" />
        <circle cx="11" cy="11" r="1.2" fill="#EA580C" />
      </svg>
    </div>
  );
}

export function RewardTicketCard({
  phaseIndex,
  reward,
  unlocked,
  loading = false,
  doneCount,
  totalSteps,
  notchBg = '#FFFFFF',
  kickerText,
  footerLeftOverride,
  footerRightOverride,
  onPress,
}: RewardTicketCardProps) {
  const safeTotal = Math.max(totalSteps, 4);
  const clampedDone = Math.min(doneCount, safeTotal);

  const fallbackPartner = reward.partnerName || 'Đối tác đồng hành';
  const kicker = loading
    ? 'ĐANG CHỌN ĐẶC QUYỀN ĐỐI TÁC PHÙ HỢP...'
    : kickerText ||
      reward.label ||
      `ĐẶC QUYỀN CHẶNG ${phaseIndex} · ${fallbackPartner.toUpperCase()}`;

  const footerLeft =
    footerLeftOverride ||
    (unlocked
      ? 'Đã mở khóa'
      : `Hoàn thành bước cuối Chặng ${phaseIndex} để nhận`);

  const footerRight =
    footerRightOverride || (unlocked ? 'Nhận đặc quyền ›' : `${clampedDone}/${safeTotal}`);

  return (
    <button
      type="button"
      onClick={onPress}
      style={{ background: 'linear-gradient(135deg, #FFF8EB 0%, #FFEBD6 100%)' }}
      className="group relative w-full rounded-[16px] border border-[#F3DFC1] text-left transition-transform active:scale-[0.99]"
    >
      {/* Upper 2-column ticket body (~72% text | ~28% warm gift box illustration) */}
      <div className="flex items-center gap-3 px-4 pb-3 pt-3.5">
        <div className="min-w-0 flex-[1_1_72%]">
          <div className="text-[11px] font-semibold leading-[15px] tracking-[0.02em] text-[#B45309]">
            {kicker}
          </div>
          {loading ? (
            <div aria-label="Đang tạo phần thưởng phù hợp" className="mt-1.5 space-y-1.5">
              <div className="h-[17px] w-full animate-pulse rounded-[6px] bg-[#F3DFC1]/85" />
              <div className="h-[17px] w-[76%] animate-pulse rounded-[6px] bg-[#F3DFC1]/65" />
            </div>
          ) : (
            <h4 className="mt-1 line-clamp-2 text-[14.5px] font-bold leading-[20px] text-[#181716] transition-opacity duration-200">
              {reward.title}
            </h4>
          )}
        </div>

        <div className="flex flex-[0_0_auto] items-center justify-end pl-1">
          <WarmGiftIllustration />
        </div>
      </div>

      {/* Perforated seam with symmetric 14px semicircular side notches matching parent card */}
      <div className="relative flex h-[14px] items-center">
        {/* Left inner border notch + z-20 outer arc blocker cleanly carving through border */}
        <span
          aria-hidden="true"
          style={{ backgroundColor: notchBg }}
          className="pointer-events-none absolute -left-[8px] top-0 z-10 h-[14px] w-[14px] rounded-full border border-[#F3DFC1]"
        />
        <span
          aria-hidden="true"
          style={{ backgroundColor: notchBg }}
          className="pointer-events-none absolute -left-[9px] -top-[1px] z-20 h-[16px] w-[8px]"
        />

        {/* Dashed separator */}
        <div className="mx-3 w-full border-t border-dashed border-[#E6CFAF]" />

        {/* Right inner border notch + z-20 outer arc blocker cleanly carving through border */}
        <span
          aria-hidden="true"
          style={{ backgroundColor: notchBg }}
          className="pointer-events-none absolute -right-[8px] top-0 z-10 h-[14px] w-[14px] rounded-full border border-[#F3DFC1]"
        />
        <span
          aria-hidden="true"
          style={{ backgroundColor: notchBg }}
          className="pointer-events-none absolute -right-[9px] -top-[1px] z-20 h-[16px] w-[8px]"
        />
      </div>

      {/* Ticket stub footer */}
      <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-1.5">
        <span className="min-w-0 truncate text-[12px] font-medium leading-[16px] text-[#78562B]">
          {footerLeft}
        </span>
        <span
          className={`shrink-0 whitespace-nowrap text-[12px] leading-[16px] tabular-nums ${
            unlocked
              ? 'font-semibold text-[#B45309] group-hover:underline'
              : 'font-semibold text-[#78562B]'
          }`}
        >
          {footerRight}
        </span>
      </div>
    </button>
  );
}
