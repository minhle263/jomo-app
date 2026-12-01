import { NextRequest, NextResponse } from 'next/server';
import { generateStructuredJSON, JOMO_BASE_SYSTEM_PROMPT } from '@/lib/ai-client';
import {
  buildFallbackPhases,
  cleanPhaseTitle,
  sanitizeRewardTitle,
  stripBannedCopy,
  type DurationLabel,
  type GoalPhaseReward,
} from '@/data/jomo-data';

function normalizeDuration(raw: unknown): DurationLabel {
  if (raw === '5 phút' || raw === '10–15 phút' || raw === '20 phút') return raw;
  return '10–15 phút';
}

const DEFAULT_PERK_TYPES: Record<1 | 2 | 3, string> = {
  1: 'Trải nghiệm sản phẩm',
  2: 'Đánh giá chuyên sâu',
  3: 'Đồng hành 1-1',
};

function sanitizePartnerCode(raw: unknown, fallbackCode: string): string {
  const cleaned = String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .trim();
  if (cleaned.length >= 5 && cleaned.length <= 14) return cleaned;
  return fallbackCode;
}

interface RawRewardPayload {
  partnerName?: string;
  perkType?: string;
  title?: string;
  whyItFits?: string;
  items?: string[];
  partnerCode?: string;
  unlockedNote?: string;
}

function mergePhaseReward(
  phaseIndex: 1 | 2 | 3,
  aiReward: RawRewardPayload | undefined,
  fallbackReward: GoalPhaseReward,
): GoalPhaseReward {
  const rawPartner = stripBannedCopy(String(aiReward?.partnerName || '').trim()).slice(0, 28);
  const partnerName =
    rawPartner && !/\bAI\b|jomo|chưa rõ/i.test(rawPartner)
      ? rawPartner
      : fallbackReward.partnerName;

  const rawPerkType = stripBannedCopy(String(aiReward?.perkType || '').trim()).slice(0, 28);
  const perkType = rawPerkType || DEFAULT_PERK_TYPES[phaseIndex];

  const cleanedItems = Array.isArray(aiReward?.items)
    ? aiReward.items
        .map((x) => stripBannedCopy(String(x).trim()))
        .filter((x) => x && !/(voucher|giảm\s*\d+%|giảm giá|mã ưu đãi)/i.test(x))
        .slice(0, 3)
    : [];

  const rawWhy = stripBannedCopy(String(aiReward?.whyItFits || '').trim());
  const rawNote = stripBannedCopy(String(aiReward?.unlockedNote || '').trim());

  return {
    label: `ĐẶC QUYỀN CHẶNG ${phaseIndex} · ${partnerName.toUpperCase()}`,
    partnerName,
    perkType,
    title: sanitizeRewardTitle(aiReward?.title, fallbackReward.title, 42),
    whyItFits:
      rawWhy && rawWhy.length <= 125
        ? rawWhy
        : fallbackReward.whyItFits,
    partnerCode: sanitizePartnerCode(aiReward?.partnerCode, fallbackReward.partnerCode),
    source: 'ai',
    unlockCondition: `Tự mở khóa khi bạn hoàn thành đủ 4 bước Chặng ${phaseIndex}`,
    unlockedNote:
      rawNote || `Đã mở khóa đặc quyền ${partnerName} cho Chặng ${phaseIndex}.`,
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
        partnerName: { type: 'string' },
        perkType: { type: 'string' },
        title: { type: 'string' },
        whyItFits: { type: 'string' },
        items: { type: 'array', items: { type: 'string' } },
        partnerCode: { type: 'string' },
      },
      required: ['partnerName', 'perkType', 'title', 'whyItFits', 'items', 'partnerCode'],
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
6. NHIỆM VỤ: Chia mục tiêu "${goalTitle}" thành đúng 3 CHẶNG tuần tự (mỗi chặng 4 bước nhỏ), KÈM 3 ĐẶC QUYỀN TRẢI NGHIỆM TỪ ĐỐI TÁC THƯƠNG HIỆU THỰC TẾ (co-marketing / sponsored milestones) bám sát đúng mục tiêu.
7. QUY TẮC TIÊU ĐỀ CHẶNG & BƯỚC NHỎ:
   - TUYỆT ĐỐI KHÔNG gắn tiền tố "Chặng 1:", "Đợt 1:" vào phase1Title/phase2Title/phase3Title. Chỉ viết tên chặng ngắn gọn.
   - Mọi bước đều gắn chặt với chủ đề, công cụ, bài tập của mục tiêu "${goalTitle}". KHÔNG đề xuất câu sức khỏe/thư giãn chung chung trừ khi mục tiêu nói về sức khỏe.
   - Chặng 1 đã có sẵn Bước 1 ("${firstStepTitle || 'bước đầu tiên'}"), chỉ trả về đúng 3 bước tiếp theo (Bước 2, 3, 4).
   - Chặng 2 trả về đúng 4 bước thử nghiệm / thực hành sâu hơn (scheduleLabel ghi "Chặng 2").
   - Chặng 3 trả về đúng 4 bước hoàn thiện đầu ra / vận hành thật (scheduleLabel ghi "Chặng 3").
8. QUY TẮC ĐẶC QUYỀN ĐỐI TÁC THƯƠNG HIỆU (CỰC KỲ QUAN TRỌNG):
   - BẮT BUỘC chọn 1 thương hiệu thật quen thuộc với người dùng Việt Nam / toàn cầu (VD: ELSA Speak, Prep, Cambly, Figma, TopCV, Notion, Nhã Nam, MindX, Strava, Coolmate, Spotify, CapCut, MoneyLover, Spiderum...) phù hợp đúng lĩnh vực của "${goalTitle}".
   - Phần thưởng PHẢI là TRẢI NGHIỆM SẢN PHẨM / ĐÁNH GIÁ CHUYÊN SÂU / ĐỒNG HÀNH 1-1 ĐỘC QUYỀN mà người dùng KHÔNG THỂ tự tìm miễn phí trên mạng xã hội:
     * Chặng 1 (perkType: "Trải nghiệm sản phẩm"): Trải nghiệm gói Pro / thư viện chọn lọc không cần thẻ (VD: "14 ngày trải nghiệm gói ELSA Pro", "1 tháng trải nghiệm Figma Professional").
     * Chặng 2 (perkType: "Đánh giá chuyên sâu"): 1 lượt chấm / góp ý hồ sơ / sản phẩm hoặc workshop kín đối tác (VD: "1 lượt chấm phát âm chi tiết tại Prep", "1 lượt góp ý hồ sơ từ chuyên gia TopCV").
     * Chặng 3 (perkType: "Đồng hành 1-1"): 1 buổi luyện/góp ý 1-1 hoặc bộ trải nghiệm sản phẩm cao cấp của brand (VD: "1 buổi luyện nói 30 phút với gia sư bản xứ", "Bộ kit trải nghiệm thể thao Coolmate Active").
   - TUYỆT ĐỐI CẤM: "Voucher", "Giảm 30%", "Giảm giá", "bộ checklist", "bộ mẫu câu", "tài liệu tự tìm", chữ "AI", "Đợt", "buông nhẹ".
   - reward.title <= 42 ký tự (nêu thẳng tên trải nghiệm, không ngoặc kép).
   - reward.whyItFits: đúng 1 câu <= 115 ký tự nối thẳng vào lợi ích cho bước kế tiếp của mục tiêu.
   - reward.items: 2–3 gạch đầu dòng cụ thể quyền lợi nhận được từ sản phẩm/dịch vụ của đối tác.
   - reward.partnerCode: mã kích hoạt trải nghiệm dạng "JOMO-XXXXXX" (chữ in hoa + số, 8–11 ký tự).`,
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
