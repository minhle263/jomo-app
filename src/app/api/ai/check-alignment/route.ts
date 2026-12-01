import { NextRequest, NextResponse } from 'next/server';
import { generateStructuredJSON, JOMO_BASE_SYSTEM_PROMPT } from '@/lib/ai-client';
import {
  matchGoalToOrientationsLocal,
  normalizeVietnameseMatch,
  stripBannedCopy,
} from '@/data/jomo-data';

function sanitizeReflectionCopy(raw: string, fallback: string): string {
  const cleaned = stripBannedCopy(raw.trim()).replace(/["“”]+/g, '').trim();
  if (
    !cleaned ||
    /(phí tiền|lãng phí|bốc đồng|không nên|sai hướng|nhất thời|\bAI\b)/i.test(cleaned)
  ) {
    return fallback;
  }
  return cleaned.length <= 210 ? cleaned : fallback;
}

function buildSmartOffTrackReflection(goalTitle: string): string {
  const norm = normalizeVietnameseMatch(goalTitle);
  if (/(mua\s+(iphone|ipad|macbook|dien thoai|laptop|may|xe|tui xach|do hieu|do cong nghe|dong ho)|san sale|chot don|mua sam)/.test(norm)) {
    const isDevice = /(iphone|ipad|macbook|dien thoai|laptop)/.test(norm);
    return isDevice
      ? 'Đổi máy mới luôn rất hào hứng, nhưng điều này đang đứng ngoài 3 định hướng bạn giữ. Nếu một tuần nữa không ai nhắc tới nó, bạn có còn thấy cần mua ngay không?'
      : 'Sắm món đồ mới luôn tạo cảm giác hào hứng, nhưng điều này đang đứng ngoài 3 định hướng bạn giữ. Nếu một tuần nữa không ai nhắc tới nó, bạn có còn thấy cần mua ngay không?';
  }
  if (/(hoc |lam banh|dan|hat|nhac|ve|chup anh|quay|content|nghe thuat|mo tiem)/.test(norm)) {
    return 'Ý tưởng này nghe rất thú vị, nhưng hiện nằm ngoài 3 định hướng bạn đang tập trung. Bạn muốn thử cho vui cuối tuần, hay sẵn sàng bớt thời gian cho các ưu tiên cũ?';
  }
  return 'Cảm giác muốn thử ngay rất dễ hiểu khi thấy xung quanh nhắc nhiều, nhưng điều này chưa khớp 3 ưu tiên hiện tại. Bạn đang thật sự cần nó hay chỉ muốn bớt sốt ruột lúc này?';
}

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

    const localCheck = matchGoalToOrientationsLocal(goalTitle, orientations);
    if (localCheck.confidence === 'high' && localCheck.matchedOrientation) {
      return NextResponse.json({
        source: 'local',
        alignment: 'matched',
        matchedOrientation: localCheck.matchedOrientation,
        reason: '',
      });
    }

    const fallbackReflection = buildSmartOffTrackReflection(goalTitle);
    const normGoal = normalizeVietnameseMatch(goalTitle);
    const isClearShoppingFomo =
      /(mua\s+(iphone|ipad|macbook|dien thoai|laptop|xe|tui xach|do hieu|do cong nghe|dong ho)|san sale|chot don)/.test(
        normGoal,
      );

    const result = await generateStructuredJSON<{
      alignment?: 'matched' | 'off_track';
      matchedOrientation?: string;
      reason?: string;
    }>({
      systemInstruction:
        `${JOMO_BASE_SYSTEM_PROMPT}\n` +
        `6. NHIỆM VỤ: Kiểm tra xem mục tiêu người dùng nhập có THẬT SỰ thuộc phạm vi ít nhất 1 trong 3 định hướng hiện tại hay không.\n` +
        `7. NGUYÊN TẮC PHẢN BIỆN TÂM LÝ NHẸ NHÀNG (Motivational Interviewing):\n` +
        `   - "matched": Khi mục tiêu phục vụ trực tiếp và hợp lý ít nhất 1 định hướng trong danh sách (chọn đúng tên nguyên văn từ 3 định hướng đó cho matchedOrientation).\n` +
        `   - "off_track": Khi mục tiêu nghiêng về mua sắm nhất thời (mua iPhone, sắm đồ, săn sale...), giải trí ngẫu hứng, hoặc mảng hoàn toàn khác ngoài 3 định hướng. KHÔNG ép gượng việc tiêu tiền mua đồ mới vào "Tự chủ tài chính".\n` +
        `   - Nếu "off_track", trường reason BẮT BUỘC là đúng 2 câu (tổng 25–36 từ, tối đa 190 ký tự):\n` +
        `     * Câu 1: Thừa nhận tự nhiên sức hút của ý định user nhập + nhắc nhẹ nó đang đứng ngoài 3 định hướng hiện tại.\n` +
        `     * Câu 2: Đặt 1 câu hỏi phản biện mở, dịu dàng, bám sát ngữ cảnh để người dùng tự soi nhu cầu thật.\n` +
        `   - CẤM TUYỆT ĐỐI từ dạy đời/phán xét ("phí tiền", "lãng phí", "bốc đồng", "không nên", "sai hướng", "nhất thời") và CẤM chữ "AI", "Đợt", "buông nhẹ".`,
      timeoutMs: 2500,
      thinkingLevel: 'minimal',
      input: `Ý định người dùng nhập: "${goalTitle}".\n3 định hướng hiện tại: ${orientations.map((o, i) => `${i + 1}. "${o}"`).join(' | ')}.`,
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

    if (isClearShoppingFomo) {
      return NextResponse.json({
        source: result?.source || 'local',
        alignment: 'off_track',
        matchedOrientation: '',
        reason: sanitizeReflectionCopy(String(result?.data?.reason || ''), fallbackReflection),
      });
    }

    if (!result?.data) {
      // Fail-open gracefully when LLM is slow/unavailable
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
        reason: sanitizeReflectionCopy(String(result.data.reason || ''), fallbackReflection),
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
