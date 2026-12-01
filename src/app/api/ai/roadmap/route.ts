import { NextRequest, NextResponse } from 'next/server';
import { generateStructuredJSON, JOMO_BASE_SYSTEM_PROMPT } from '@/lib/ai-client';
import {
  buildFallbackPhases,
  cleanPhaseTitle,
  sanitizeRewardTitle,
  stripBannedCopy,
  type DurationLabel,
  type GoalPhaseReward,
  type RewardCategory,
} from '@/data/jomo-data';

function normalizeDuration(raw: unknown): DurationLabel {
  if (raw === '5 phút' || raw === '10–15 phút' || raw === '20 phút') return raw;
  return '10–15 phút';
}

const PHASE_CATEGORIES: Record<1 | 2 | 3, RewardCategory> = {
  1: 'Bộ khung thực hành',
  2: 'Gỡ vướng & Nâng chất',
  3: 'Hướng mở rộng',
};

interface RawRewardPayload {
  title?: string;
  benefit?: string;
  unlockedNote?: string;
  items?: string[];
  nextDirection?: string;
}

function mergePhaseReward(
  phaseIndex: 1 | 2 | 3,
  aiReward: RawRewardPayload | undefined,
  fallbackReward: GoalPhaseReward,
): GoalPhaseReward {
  const category = PHASE_CATEGORIES[phaseIndex];
  const cleanedItems = Array.isArray(aiReward?.items)
    ? aiReward.items
        .map((x) => stripBannedCopy(String(x).trim()))
        .filter((x) => x && !/(voucher|giảm\s*\d+%|mã ưu đãi)/i.test(x))
        .slice(0, 4)
    : [];

  const rawBenefit = stripBannedCopy(String(aiReward?.benefit || '').trim());
  const rawNextDirection = stripBannedCopy(String(aiReward?.nextDirection || '').trim());
  const rawNote = stripBannedCopy(String(aiReward?.unlockedNote || '').trim());

  return {
    label: `PHẦN THƯỞNG CHẶNG ${phaseIndex} · ${category.toUpperCase()}`,
    category,
    title: sanitizeRewardTitle(aiReward?.title, fallbackReward.title, 46),
    benefit:
      rawBenefit && rawBenefit.length <= 120
        ? rawBenefit
        : fallbackReward.benefit,
    nextDirection:
      rawNextDirection && rawNextDirection.length <= 140
        ? rawNextDirection
        : fallbackReward.nextDirection,
    source: 'ai',
    unlockCondition: `Tự mở khóa khi bạn hoàn thành đủ 4 bước Chặng ${phaseIndex}`,
    unlockedNote:
      rawNote || `Đã lưu hành trang Chặng ${phaseIndex} vào kho của bạn.`,
    items: cleanedItems.length >= 2 ? cleanedItems : fallbackReward.items,
  };
}

export async function POST(req: NextRequest) {
  let goalTitle = '';
  let firstStepTitle = '';
  let durationLabel: DurationLabel = '10–15 phút';
  let scheduleLabel = 'Trưa mai 12:30';

  try {
    const body = await req.json();
    goalTitle = String(body.goalTitle || '').trim();
    firstStepTitle = String(body.firstStepTitle || '').trim();
    durationLabel = normalizeDuration(body.durationLabel);
    scheduleLabel = String(body.scheduleLabel || 'Trưa mai 12:30').trim();
    const archetype = String(body.archetype || 'B');
    const orientationTag = String(body.orientationTag || '').trim();

    if (!goalTitle) {
      return NextResponse.json({
        source: 'fallback',
        phases: buildFallbackPhases({ goalTitle: 'Mục tiêu mới', firstStepTitle, durationLabel, scheduleLabel }),
      });
    }

    const fallbackPhases = buildFallbackPhases({
      goalTitle,
      firstStepTitle,
      durationLabel,
      scheduleLabel,
    });

    const rewardSchema = {
      type: 'object',
      properties: {
        title: { type: 'string' },
        benefit: { type: 'string' },
        items: { type: 'array', items: { type: 'string' } },
        nextDirection: { type: 'string' },
        unlockedNote: { type: 'string' },
      },
      required: ['title', 'benefit', 'items', 'nextDirection'],
    };

    const stepItemSchema = {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          durationLabel: { type: 'string' },
          scheduleLabel: { type: 'string' },
        },
        required: ['title', 'durationLabel'],
      },
    };

    const result = await generateStructuredJSON<{
      phase1Title?: string;
      phase1RemainingSteps?: Array<{ title?: string; durationLabel?: string; scheduleLabel?: string }>;
      phase1Reward?: RawRewardPayload;
      phase2Title?: string;
      phase2Steps?: Array<{ title?: string; durationLabel?: string; scheduleLabel?: string }>;
      phase2Reward?: RawRewardPayload;
      phase3Title?: string;
      phase3Steps?: Array<{ title?: string; durationLabel?: string; scheduleLabel?: string }>;
      phase3Reward?: RawRewardPayload;
    }>({
      systemInstruction: `
${JOMO_BASE_SYSTEM_PROMPT}
6. NHIỆM VỤ: Chia mục tiêu "${goalTitle}" thành đúng 3 CHẶNG tuần tự (mỗi chặng 4 bước nhỏ), KÈM 3 PHẦN THƯỞNG HÀNH TRANG HỌC TẬP / THỰC HÀNH LẤY CHÍNH MỤC TIÊU LÀM GỐC để giúp người dùng đi sâu và phát triển mục tiêu ở chặng kế tiếp.
7. QUY TẮC TIÊU ĐỀ CHẶNG & BƯỚC NHỎ:
   - TUYỆT ĐỐI KHÔNG gắn tiền tố "Chặng 1:", "Đợt 1:" vào phase1Title/phase2Title/phase3Title. Chỉ viết tên chặng ngắn gọn (VD: "Làm quen & phác thảo khung").
   - Mọi bước đều gắn chặt với chủ đề, công cụ, bài tập của mục tiêu "${goalTitle}". KHÔNG đề xuất câu sức khỏe/thư giãn chung chung trừ khi mục tiêu nói về sức khỏe.
   - Chặng 1 đã có sẵn Bước 1 ("${firstStepTitle || 'bước đầu tiên'}"), chỉ trả về đúng 3 bước tiếp theo (Bước 2, 3, 4).
   - Chặng 2 trả về đúng 4 bước tạo sản phẩm thử nghiệm / thực hành sâu hơn (scheduleLabel ghi "Chặng 2").
   - Chặng 3 trả về đúng 4 bước hoàn thiện đầu ra / vận hành thật (scheduleLabel ghi "Chặng 3").
8. QUY TẮC PHẦN THƯỞNG LẤY MỤC TIÊU LÀM GỐC (QUAN TRỌNG):
   - TUYỆT ĐỐI CẤM voucher, giảm giá %, mã khuyến mãi (promo code), bán khóa học hay nhắc chữ "AI", "Đợt", "buông nhẹ".
   - Phần thưởng là BỘ CÔNG CỤ BỔ SUNG / HƯỚNG PHÁT TRIỂN gắn chặt với mục tiêu "${goalTitle}" theo 3 bậc:
     * Chặng 1 (Bộ khung thực hành): Mẫu ghi chú / danh sách kiểm tra / bài tập mẫu dùng ngay cho Chặng 2 (VD: "Bộ 15 mẫu câu mở đầu & nối ý khi họp").
     * Chặng 2 (Gỡ vướng & Nâng chất): Tiêu chí tự rà chất lượng / mẹo xử lý tình huống khó trước Chặng 3 (VD: "Bộ tiêu chí rà phát âm & gỡ bí từ 10 phút").
     * Chặng 3 (Hướng mở rộng): Định hướng kỹ năng tiếp theo / dự án nâng cao / cách duy trì bền vững sau khi xong mục tiêu.
   - reward.title ngắn gọn <= 44 ký tự (không ngoặc kép, không dấu "...").
   - reward.benefit <= 105 ký tự: nêu rõ phần thưởng này giúp ích trực tiếp gì cho mục tiêu.
   - reward.items: đúng 3 gạch đầu dòng thực tế dùng được ngay.
   - reward.nextDirection: 1 gợi ý bước phát triển hoặc tài nguyên thực hành kế tiếp gắn mục tiêu.`,
      timeoutMs: 14000,
      input: `Mục tiêu: "${goalTitle}". Bước 1 Chặng 1 đã có: "${firstStepTitle}". Nhóm hành trình: ${archetype}. Định hướng: "${orientationTag}".`,
      schema: {
        type: 'object',
        properties: {
          phase1Title: { type: 'string' },
          phase1RemainingSteps: stepItemSchema,
          phase1Reward: rewardSchema,
          phase2Title: { type: 'string' },
          phase2Steps: stepItemSchema,
          phase2Reward: rewardSchema,
          phase3Title: { type: 'string' },
          phase3Steps: stepItemSchema,
          phase3Reward: rewardSchema,
        },
        required: [
          'phase1Title',
          'phase1RemainingSteps',
          'phase1Reward',
          'phase2Title',
          'phase2Steps',
          'phase2Reward',
          'phase3Title',
          'phase3Steps',
          'phase3Reward',
        ],
      },
    });

    if (!result?.data) {
      return NextResponse.json({ source: 'fallback', phases: fallbackPhases });
    }

    const d = result.data;
    const baseTs = Date.now();

    const p1Rest = (d.phase1RemainingSteps || []).slice(0, 3);
    while (p1Rest.length < 3) {
      const fb = fallbackPhases[0].steps[p1Rest.length + 1];
      p1Rest.push({ title: fb.title, durationLabel: fb.durationLabel, scheduleLabel: fb.scheduleLabel });
    }

    const p2Raw = (d.phase2Steps || []).slice(0, 4);
    while (p2Raw.length < 4) {
      const fb = fallbackPhases[1].steps[p2Raw.length];
      p2Raw.push({ title: fb.title, durationLabel: fb.durationLabel, scheduleLabel: fb.scheduleLabel });
    }

    const p3Raw = (d.phase3Steps || []).slice(0, 4);
    while (p3Raw.length < 4) {
      const fb = fallbackPhases[2].steps[p3Raw.length];
      p3Raw.push({ title: fb.title, durationLabel: fb.durationLabel, scheduleLabel: fb.scheduleLabel });
    }

    const merged = [
      {
        ...fallbackPhases[0],
        title: stripBannedCopy(cleanPhaseTitle(d.phase1Title, fallbackPhases[0].title)),
        steps: [
          fallbackPhases[0].steps[0],
          ...p1Rest.map((s, idx) => ({
            id: `step-${baseTs}-1-${idx + 2}`,
            title: stripBannedCopy(s.title?.trim() || fallbackPhases[0].steps[idx + 1].title),
            durationLabel: normalizeDuration(s.durationLabel),
            scheduleLabel: stripBannedCopy(s.scheduleLabel?.trim() || 'Tuần này'),
            done: false,
          })),
        ],
        reward: mergePhaseReward(1, d.phase1Reward, fallbackPhases[0].reward),
      },
      {
        ...fallbackPhases[1],
        title: stripBannedCopy(cleanPhaseTitle(d.phase2Title, fallbackPhases[1].title)),
        steps: p2Raw.map((s, idx) => ({
          id: `step-${baseTs}-2-${idx + 1}`,
          title: stripBannedCopy(s.title?.trim() || fallbackPhases[1].steps[idx].title),
          durationLabel: normalizeDuration(s.durationLabel),
          scheduleLabel: stripBannedCopy(s.scheduleLabel?.trim() || 'Chặng 2'),
          done: false,
        })),
        reward: mergePhaseReward(2, d.phase2Reward, fallbackPhases[1].reward),
      },
      {
        ...fallbackPhases[2],
        title: stripBannedCopy(cleanPhaseTitle(d.phase3Title, fallbackPhases[2].title)),
        steps: p3Raw.map((s, idx) => ({
          id: `step-${baseTs}-3-${idx + 1}`,
          title: stripBannedCopy(s.title?.trim() || fallbackPhases[2].steps[idx].title),
          durationLabel: normalizeDuration(s.durationLabel),
          scheduleLabel: stripBannedCopy(s.scheduleLabel?.trim() || 'Chặng 3'),
          done: false,
        })),
        reward: mergePhaseReward(3, d.phase3Reward, fallbackPhases[2].reward),
      },
    ];

    return NextResponse.json({ source: result.source, phases: merged });
  } catch {
    return NextResponse.json({
      source: 'fallback',
      phases: buildFallbackPhases({
        goalTitle: goalTitle || 'Mục tiêu mới',
        firstStepTitle,
        durationLabel,
        scheduleLabel,
      }),
    });
  }
}
