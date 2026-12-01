import { NextRequest, NextResponse } from 'next/server';
import { generateStructuredJSON, JOMO_BASE_SYSTEM_PROMPT } from '@/lib/ai-client';
import {
  matchGoalToOrientationsLocal,
  normalizeVietnameseMatch,
  stripBannedCopy,
} from '@/data/jomo-data';

export async function POST(req: NextRequest) {
  let orientations: string[] = [];
  let goalTitle = '';

  try {
    const body = await req.json();
    goalTitle = String(body.goalTitle || '').trim();
    orientations = Array.isArray(body.orientations)
      ? body.orientations.map((s: unknown) => String(s).trim()).filter(Boolean)
      : [];

    if (!goalTitle || orientations.length === 0) {
      return NextResponse.json({
        source: 'fallback',
        alignment: 'matched',
        matchedOrientation: orientations[0] || '',
        reason: '',
      });
    }

    // Fast path: confident local match skips network latency cleanly
    const localCheck = matchGoalToOrientationsLocal(goalTitle, orientations);
    if (localCheck.confidence === 'high' && localCheck.matchedOrientation) {
      return NextResponse.json({
        source: 'local',
        alignment: 'matched',
        matchedOrientation: localCheck.matchedOrientation,
        reason: '',
      });
    }

    // Fast-path obvious FOMO luxury consumption away from non-relevant orientations
    const normGoal = normalizeVietnameseMatch(goalTitle);
    const hasHealthOrTechBuy =
      /(mua\s+(iphone|ipad|macbook|dien thoai|xe|tui xach|do hieu|do cong nghe|dong ho)|san sale|chot don)/.test(
        normGoal,
      );
    if (hasHealthOrTechBuy) {
      return NextResponse.json({
        source: 'local',
        alignment: 'off_track',
        matchedOrientation: '',
        reason: 'Nhu cầu mua sắm này hiện chưa thuộc 3 định hướng bạn đang ưu tiên.',
      });
    }

    const result = await generateStructuredJSON<{
      alignment?: 'matched' | 'off_track';
      matchedOrientation?: string;
      reason?: string;
    }>({
      systemInstruction:
        `${JOMO_BASE_SYSTEM_PROMPT}\n` +
        `6. NHIỆM VỤ: Kiểm tra xem mục tiêu người dùng nhập có THẬT SỰ thuộc phạm vi ít nhất 1 trong 3 định hướng hiện tại hay không.\n` +
        `7. NGUYÊN TẮC CHẤM NGHIÊM TÚC NHƯNG CÔNG BẰNG:\n` +
        `   - "matched": Khi mục tiêu phục vụ trực tiếp và hợp lý ít nhất 1 định hướng trong danh sách (phải chọn đúng tên nguyên văn từ 3 định hướng đó cho matchedOrientation).\n` +
        `   - "off_track": Khi mục tiêu nghiêng về mua sắm nhất thời, giải trí ngẫu hứng, hoặc mảng hoàn toàn khác ngoài 3 định hướng (ví dụ: mua iPhone 18 Pro, đi du lịch ngẫu hứng, học hát khi 3 định hướng là tài chính/kỹ năng nghề/bình an). KHÔNG ép gượng "mua đồ đắt tiền" vào "Tự chủ tài chính" trừ khi người dùng viết về lập quỹ tiết kiệm hay quản lý chi tiêu.\n` +
        `   - reason: 1 câu tiếng Việt ngắn gọn <= 18 từ giải thích tự nhiên, KHÔNG nhắc "AI", "Đợt", "buông nhẹ".`,
      timeoutMs: 2500,
      thinkingLevel: 'minimal',
      input: `Mục tiêu người dùng nhập: "${goalTitle}".\n3 định hướng hiện tại: ${orientations.map((o, i) => `${i + 1}. "${o}"`).join(' | ')}.`,
      schema: {
        type: 'object',
        properties: {
          alignment: { type: 'string', enum: ['matched', 'off_track'] },
          matchedOrientation: { type: 'string' },
          reason: { type: 'string' },
        },
        required: ['alignment'],
      },
    });

    if (!result?.data) {
      // Fail-open gracefully when LLM is slow/unavailable so user is never blocked
      return NextResponse.json({
        source: 'fallback',
        alignment: 'matched',
        matchedOrientation: orientations[0],
        reason: '',
      });
    }

    if (result.data.alignment === 'off_track') {
      return NextResponse.json({
        source: result.source,
        alignment: 'off_track',
        matchedOrientation: '',
        reason: stripBannedCopy(
          String(result.data.reason || '').trim() ||
            'Ý định này đang nằm ngoài 3 định hướng hiện tại của bạn.',
        ),
      });
    }

    const rawOri = String(result.data.matchedOrientation || '').trim();
    const matched =
      orientations.find((o) => normalizeVietnameseMatch(o) === normalizeVietnameseMatch(rawOri)) ||
      orientations[0];

    return NextResponse.json({
      source: result.source,
      alignment: 'matched',
      matchedOrientation: matched,
      reason: '',
    });
  } catch {
    return NextResponse.json({
      source: 'fallback',
      alignment: 'matched',
      matchedOrientation: orientations[0] || '',
      reason: '',
    });
  }
}
