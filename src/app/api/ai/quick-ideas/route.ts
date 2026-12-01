import { NextRequest, NextResponse } from 'next/server';
import { generateStructuredJSON, JOMO_BASE_SYSTEM_PROMPT } from '@/lib/ai-client';
import { stripBannedCopy } from '@/data/jomo-data';

const STATIC_IDEAS_BY_CATEGORY: Record<string, [string, string, string]> = {
  'Học kỹ năng': [
    'Xem 1 video ngắn giải thích khái niệm cốt lõi để nắm bức tranh chung',
    'Thử làm 1 bài tập hoặc ví dụ đơn giản dài khoảng 10–15 phút',
    'Ghi chú 3 điều bạn thấy tò mò nhất để tìm hiểu thêm hôm sau',
  ],
  'Luyện tiếng Anh giao tiếp': [
    'Chọn 5 mẫu câu giao tiếp ngắn hay dùng nhất trong công việc để tập nói theo',
    'Nghe 1 đoạn hội thoại ngắn 3 phút và nhại lại ngữ điệu tự nhiên',
    'Thu âm thử 1 phút tự giới thiệu công việc để nghe lại độ rõ chữ',
  ],
  'Dự án riêng': [
    'Phác thảo nhanh trên giấy 3 ý chính cho dự án nhỏ của bạn',
    'Chọn 1 phần việc nhẹ nhất để làm nháp thử trong 15 phút',
    'Rà lại mục tiêu dự án xem điểm nào hợp với nhịp hiện tại của mình',
  ],
  'Đọc 15 phút': [
    'Đọc 1 chương hoặc 5–7 trang sách đang mở dở tối nay',
    'Đọc 1 bài viết chuyên môn nhẹ nhàng và gạch chân 2 ý tâm đắc',
    'Nghe tóm tắt sách hoặc đọc lại ghi chú cũ trong 15 phút thư giãn',
  ],
  'Ngủ sớm & tập nhẹ': [
    'Cất điện thoại trước giờ ngủ 20 phút và kéo giãn cổ vai gáy nhẹ nhàng',
    'Đi bộ chậm hoặc hít thở sâu thư giãn 10 phút giúp dễ ngủ hơn',
    'Uống một ly nước ấm, nghe nhạc êm và chuẩn bị đi ngủ đúng giờ',
  ],
  'Sắp xếp lại tuần': [
    'Lọc lại danh sách việc tuần này và bỏ bớt 1–2 việc chưa thật sự cần',
    'Chốt trước 2 khung giờ trống để dành riêng cho bản thân nghỉ ngơi',
    'Chọn đúng 1–2 việc ưu tiên nhất cho ngày mai để đầu óc nhẹ hơn',
  ],
};

function getFallbackIdeas(category: string): [string, string, string] {
  if (STATIC_IDEAS_BY_CATEGORY[category]) return STATIC_IDEAS_BY_CATEGORY[category];
  return [
    `Dành 10 phút tìm hiểu nhẹ một góc nhỏ của ${category.toLowerCase()}`,
    `Thử 1 bước thực hành ngắn 15 phút gắn với ${category.toLowerCase()}`,
    `Chọn 1 đầu ra thật nhỏ về ${category.toLowerCase()} để làm trong tuần này`,
  ];
}

export async function POST(req: NextRequest) {
  let category = '';
  try {
    const body = await req.json();
    category = String(body.category || '').trim();
    const archetype = String(body.archetype || 'B');
    const orientations: string[] = Array.isArray(body.orientations)
      ? body.orientations.map(String).filter(Boolean)
      : [];
    const previousIdeas: string[] = Array.isArray(body.previousIdeas)
      ? body.previousIdeas.map(String).filter(Boolean)
      : [];
    const fallbackIdeas = getFallbackIdeas(category);

    if (!category) {
      return NextResponse.json({ source: 'fallback', ideas: fallbackIdeas });
    }

    const result = await generateStructuredJSON<{ ideas?: string[] }>({
      systemInstruction:
        `${JOMO_BASE_SYSTEM_PROMPT}\n` +
        `6. Người dùng vừa chạm thẻ gợi ý "${category}". Đề xuất đúng 3 ý định hoạt động CỤ THỂ gắn 100% với chủ đề "${category}", nhẹ nhàng, mỗi ý định <= 12 từ bằng tiếng Việt tự nhiên. KHÔNG nhắc chữ "AI", "Đợt", "buông nhẹ".\n` +
        `7. KHÔNG để tên định hướng (nhất là "Bình an & bớt áp lực") làm lệch chủ đề của "${category}" sang hít thở/thư giãn trừ khi chính "${category}" là nghỉ ngơi.`,
      timeoutMs: 7500,
      input:
        `Nhóm ${archetype}. Chủ đề vừa chạm (ƯU TIÊN SỐ 1): "${category}". ` +
        `Định hướng tham khảo nhẹ: ${orientations.join(', ') || 'Phát triển nhẹ nhàng'}. ` +
        `Các gợi ý đã hiện trước đó (tránh lặp lại): ${previousIdeas.join(' | ') || 'Chưa có'}. ` +
        `Hãy đề xuất 3 hoạt động mới cụ thể gắn trực tiếp với "${category}".`,
      schema: {
        type: 'object',
        properties: {
          ideas: {
            type: 'array',
            items: { type: 'string', description: 'Hoạt động cụ thể, ngắn gọn tối đa 12 từ' },
          },
        },
        required: ['ideas'],
      },
    });

    if (!result || !Array.isArray(result.data.ideas) || result.data.ideas.length === 0) {
      return NextResponse.json({
        source: process.env.GEMINI_API_KEY ? 'fallback' : 'mock',
        ideas: fallbackIdeas,
      });
    }

    return NextResponse.json({
      source: result.source,
      ideas: result.data.ideas.slice(0, 3).map((x) => stripBannedCopy(String(x))),
    });
  } catch {
    return NextResponse.json({
      source: 'fallback',
      ideas: getFallbackIdeas(category),
    });
  }
}
