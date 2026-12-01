import { NextRequest, NextResponse } from 'next/server';
import { generateStructuredJSON, JOMO_BASE_SYSTEM_PROMPT } from '@/lib/ai-client';
import {
  cleanGoalPhrase,
  normalizeVietnameseMatch,
  ORIENTATION_CHIPS_DICT,
  stripBannedCopy,
} from '@/data/jomo-data';

const NORM_DICT = Object.fromEntries(
  Object.entries(ORIENTATION_CHIPS_DICT).map(([k, v]) => [normalizeVietnameseMatch(k), v]),
);

export async function POST(req: NextRequest) {
  let orientation = '';
  try {
    const body = await req.json();
    orientation = String(body.orientation || '').trim();
    const archetype = String(body.archetype || 'B');

    if (!orientation) {
      return NextResponse.json({ source: 'fallback', chips: [] });
    }

    const norm = normalizeVietnameseMatch(orientation);
    if (NORM_DICT[norm]) {
      return NextResponse.json({ source: 'dict', chips: NORM_DICT[norm] });
    }

    const short = cleanGoalPhrase(orientation, 18).toLowerCase();
    const fallbackChips = [
      `Thử 15 phút: ${short}`,
      `Lập kế hoạch nhỏ cho ${short}`,
      `Hoàn thiện 1 bước về ${short}`,
    ];

    const result = await generateStructuredJSON<{ chips?: string[] }>({
      systemInstruction:
        `${JOMO_BASE_SYSTEM_PROMPT}\n` +
        `6. Người dùng có định hướng tùy chỉnh: "${orientation}". Đề xuất đúng 3 gợi ý mục tiêu hành động cụ thể, thực tế bằng tiếng Việt ngắn gọn (mỗi thẻ <= 28 ký tự, 3–6 từ) để hiển thị thành chip bấm nhanh.\n` +
        `7. TUYỆT ĐỐI KHÔNG dùng chữ "AI", "Đợt", "buông nhẹ" hay câu quá trừu tượng.`,
      timeoutMs: 4000,
      thinkingLevel: 'minimal',
      input: `Nhóm hành trình ${archetype}. Định hướng tùy chỉnh: "${orientation}". Hãy trả về đúng 3 chip mục tiêu cụ thể thật dễ bắt đầu.`,
      schema: {
        type: 'object',
        properties: {
          chips: {
            type: 'array',
            items: { type: 'string', description: 'Gợi ý mục tiêu ngắn <= 28 ký tự' },
          },
        },
        required: ['chips'],
      },
    });

    if (!result?.data?.chips?.length) {
      return NextResponse.json({ source: 'fallback', chips: fallbackChips });
    }

    const cleaned = result.data.chips
      .map((c) => stripBannedCopy(String(c).trim()))
      .filter((c) => c.length >= 4 && c.length <= 36)
      .slice(0, 3);

    return NextResponse.json({
      source: result.source,
      chips: cleaned.length >= 2 ? cleaned : fallbackChips,
    });
  } catch {
    const short = cleanGoalPhrase(orientation || 'mục tiêu này', 18).toLowerCase();
    return NextResponse.json({
      source: 'fallback',
      chips: [`Thử 15 phút: ${short}`, `Lên 1 bước nhỏ về ${short}`],
    });
  }
}
