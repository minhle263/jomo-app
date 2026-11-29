import { NextRequest, NextResponse } from 'next/server';
import { generateStructuredJSON, JOMO_BASE_SYSTEM_PROMPT } from '@/lib/ai-client';
import {
  buildFallbackPhases,
  sanitizeRewardTitle,
  type DurationLabel,
  type GoalPhaseReward,
} from '@/data/jomo-data';

function normalizeDuration(raw: unknown): DurationLabel {
  if (raw === '5 phút' || raw === '10–15 phút' || raw === '20 phút') return raw;
  return '10–15 phút';
}

function sanitizePromoCode(raw: unknown, fallbackCode: string): string {
  const cleaned = String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .trim();
  if (cleaned.length >= 4 && cleaned.length <= 14) return cleaned;
  return fallbackCode;
}

interface RawRewardPayload {
  title?: string;
  promoCode?: string;
  unlockedNote?: string;
  items?: string[];
}

function mergePhaseReward(
  phaseIndex: 1 | 2 | 3,
  aiReward: RawRewardPayload | undefined,
  fallbackReward: GoalPhaseReward,
): GoalPhaseReward {
  const cleanedItems = Array.isArray(aiReward?.items)
    ? aiReward.items
        .map((x) => String(x).trim())
        .filter(Boolean)
        .slice(0, 3)
    : [];

  return {
    label: `PHẦN THƯỞNG ĐỢT ${phaseIndex} · AI ĐỀ XUẤT`,
    title: sanitizeRewardTitle(aiReward?.title, fallbackReward.title, 44),
    promoCode: sanitizePromoCode(aiReward?.promoCode, fallbackReward.promoCode || `JOMO-P${phaseIndex}`),
    source: 'ai',
    unlockCondition: `Tự mở khóa khi bạn hoàn thành đủ 4 bước Đợt ${phaseIndex}`,
    unlockedNote:
      aiReward?.unlockedNote?.trim() || `Đã lưu ưu đãi Đợt ${phaseIndex} vào Hành trang của bạn.`,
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
        promoCode: { type: 'string' },
        unlockedNote: { type: 'string' },
        items: { type: 'array', items: { type: 'string' } },
      },
      required: ['title', 'promoCode', 'items'],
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
5. NHIỆM VỤ: Chia mục tiêu "${goalTitle}" thành đúng 3 ĐỢT tuần tự (mỗi đợt 4 bước nhỏ), KÈM 3 PHẦN THƯỞNG ƯU ĐÃI HỌC TẬP / NÂNG CẤP BẢN THÂN hấp dẫn sát đúng mục tiêu.
6. QUY TẮC BƯỚC NHỎ:
   - Mọi bước đều gắn chặt với chủ đề, công cụ, bài tập của mục tiêu "${goalTitle}". KHÔNG đề xuất câu sức khỏe/thư giãn chung chung trừ khi mục tiêu nói về sức khỏe.
   - Đợt 1 đã có sẵn Bước 1 ("${firstStepTitle || 'bước đầu tiên'}"), chỉ trả về đúng 3 bước tiếp theo (Bước 2, 3, 4).
   - Đợt 2 trả về đúng 4 bước tạo sản phẩm thử nghiệm / thực hành sâu hơn.
   - Đợt 3 trả về đúng 4 bước hoàn thiện đầu ra / vận hành thật.
7. QUY TẮC PHẦN THƯỞNG TẤM VÉ (QUAN TRỌNG):
   - KHÔNG đặt tên kiểu "Bộ checklist khởi đầu..." hay "Khung thực hành...". Phần thưởng PHẢI là ưu đãi/đặc quyền học tập sát mục tiêu theo 3 bậc tăng dần giá trị:
     * Đợt 1: Voucher khóa học cơ bản / Giảm giá sách / Gói dùng thử (VD gọn: "Voucher 30% khóa AI & Ebook prompt", "Giảm 50K sách UI/UX & 5 mẫu Figma").
     * Đợt 2: Vé workshop thực hành / Gói Pro 1 tháng (VD gọn: "Vé workshop AI & gói Pro 1 tháng", "Vé workshop giữ chân người xem live").
     * Đợt 3: Suất cố vấn 1-1 Mentor / Voucher chuyên sâu (VD gọn: "Suất cố vấn 1-1 & giảm 50% khóa sâu", "Suất cố vấn 1-1 cùng Mentor kênh").
   - BẮT BUỘC reward.title ĐỦ NGHĨA và NGẮN TỪ 26 ĐẾN 40 KÝ TỰ (tối đa 8 chữ), bỏ sạch từ thừa như "tham gia", "trong ngành", "chuyên nghiệp", KHÔNG ngoặc kép, KHÔNG dấu "...".
   - Thêm reward.promoCode dạng "JOMO-XXXX" (viết hoa, 7-11 ký tự) và đúng 3 gạch đầu dòng "items" nêu quyền lợi cụ thể hấp dẫn.`,
      timeoutMs: 14000,
      input: `Mục tiêu: "${goalTitle}". Bước 1 Đợt 1 đã có: "${firstStepTitle}". Nhóm hành trình: ${archetype}. Định hướng: "${orientationTag}".`,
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
        title: d.phase1Title?.trim() || fallbackPhases[0].title,
        steps: [
          fallbackPhases[0].steps[0],
          ...p1Rest.map((s, idx) => ({
            id: `step-${baseTs}-1-${idx + 2}`,
            title: s.title?.trim() || fallbackPhases[0].steps[idx + 1].title,
            durationLabel: normalizeDuration(s.durationLabel),
            scheduleLabel: s.scheduleLabel?.trim() || 'Tuần này',
            done: false,
          })),
        ],
        reward: mergePhaseReward(1, d.phase1Reward, fallbackPhases[0].reward),
      },
      {
        ...fallbackPhases[1],
        title: d.phase2Title?.trim() || fallbackPhases[1].title,
        steps: p2Raw.map((s, idx) => ({
          id: `step-${baseTs}-2-${idx + 1}`,
          title: s.title?.trim() || fallbackPhases[1].steps[idx].title,
          durationLabel: normalizeDuration(s.durationLabel),
          scheduleLabel: s.scheduleLabel?.trim() || 'Đợt 2',
          done: false,
        })),
        reward: mergePhaseReward(2, d.phase2Reward, fallbackPhases[1].reward),
      },
      {
        ...fallbackPhases[2],
        title: d.phase3Title?.trim() || fallbackPhases[2].title,
        steps: p3Raw.map((s, idx) => ({
          id: `step-${baseTs}-3-${idx + 1}`,
          title: s.title?.trim() || fallbackPhases[2].steps[idx].title,
          durationLabel: normalizeDuration(s.durationLabel),
          scheduleLabel: s.scheduleLabel?.trim() || 'Đợt 3',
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
