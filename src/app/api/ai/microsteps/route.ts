import { NextRequest, NextResponse } from 'next/server';
import { generateStructuredJSON, JOMO_BASE_SYSTEM_PROMPT } from '@/lib/ai-client';
import { buildSmartMicrostepsFallback, stripBannedCopy, type DurationLabel } from '@/data/jomo-data';

const DURATIONS: DurationLabel[] = ['5 phút', '10–15 phút', '20 phút'];

function buildGoalFallback(goalTitle: string, preferredPriority = 'Học kỹ năng mới') {
  const map = buildSmartMicrostepsFallback(goalTitle);
  return {
    suggestedPriority: preferredPriority,
    alignment: 'matched' as const,
    suggestedNewPriority: null as string | null,
    steps: DURATIONS.map((durationLabel) => ({
      durationLabel,
      title: map[durationLabel],
    })),
  };
}

export async function POST(req: NextRequest) {
  let rawGoalTitle = '';
  let fallbackPriority = 'Học kỹ năng mới';

  try {
    const body = await req.json();
    rawGoalTitle = String(body.goalTitle || '').trim();
    const archetype = String(body.archetype || 'B');
    const orientations: string[] = Array.isArray(body.orientations)
      ? body.orientations.map(String).filter(Boolean)
      : [];
    const existingSteps: string[] = Array.isArray(body.existingSteps)
      ? body.existingSteps.map(String).filter(Boolean)
      : [];
    const previousSuggestions: string[] = Array.isArray(body.previousSuggestions)
      ? body.previousSuggestions.map(String).filter(Boolean)
      : [];
    const variantSeed = Number(body.variantSeed || 0);

    fallbackPriority = orientations[0] || fallbackPriority;

    if (!rawGoalTitle) {
      return NextResponse.json({ source: 'fallback', ...buildGoalFallback('', fallbackPriority) });
    }

    const fallback = buildGoalFallback(rawGoalTitle, fallbackPriority);

    const systemInstruction = `
${JOMO_BASE_SYSTEM_PROMPT}
5. NHIỆM VỤ CỐT LÕI: Thiết kế đúng 3 bước hành động đầu tiên siêu nhỏ, CỤ THỂ THEO ĐÚNG CHỦ ĐỀ MỤC TIÊU của người dùng cho đúng 3 mốc thời lượng: "5 phút", "10–15 phút", "20 phút".
6. QUY TẮC BẮT BUỘC VỀ MỨC ĐỘ KHỚP MỤC TIÊU:
   - MỌI BƯỚC ĐỀU PHẢI NHẮC TRỰC TIẾP ĐẾN HOẠT ĐỘNG, KỸ NĂNG, CÔNG CỤ HOẶC BÀI TẬP THỰC TẾ PHỤC VỤ MỤC TIÊU ĐÓ.
   - TUYỆT ĐỐI CẤM gợi ý các câu chăm sóc sức khỏe/thư giãn chung chung (ví dụ: hít thở sâu, nhắm mắt, uống nước ấm, thiền, dọn bàn) hoặc câu quá chung chung (ví dụ: "đọc 1 bài tổng quan chung chung" không nêu tên chủ đề), TRỪ KHI chính mục tiêu người dùng nhập vào là về thư giãn, thiền hoặc sức khỏe.
    - KHÔNG BAO GIỜ để nhãn định hướng (nhất là "Bình an & bớt áp lực") làm lệch nội dung bước hành động sang thư giãn. Định hướng CHỈ dùng để chọn "suggestedPriority" phù hợp nhất từ danh sách định hướng.
    - Nếu đầu vào không dấu hoặc sai chính tả (VD: "toi muôn làm ca si"), tự hiểu đúng ý tiếng Việt có dấu; gợi ý hành động thực hành trực tiếp sát lĩnh vực (VD: ca hát → luyện thở/tập ngân đoạn điệp khúc/thu âm thử 30 giây), tránh mặc định khuyên "đọc tài liệu" cho các kỹ năng thực hành.
    - Mỗi tiêu đề gọn 7–14 từ, rõ việc cần làm ngay ở từng mốc thời gian (5 phút = bước mở màn cực nhẹ; 10–15 phút = bước tìm hiểu/thử ngắn; 20 phút = bước thực hành ra kết quả nhỏ).
7. VÍ DỤ MẪU CHUẨN:
   - Mục tiêu "Học làm UI/UX freelance":
     * 5 phút: "Ghi 3 kỹ năng Figma hoặc UI/UX bạn thấy cần nhất để nhận job đầu tiên"
     * 10–15 phút: "Mở 2 portfolio UI/UX ngắn trên Behance để xem cách họ trình bày case study"
     * 20 phút: "Vẽ nháp 1 màn hình landing đơn giản trong Figma theo mẫu bạn vừa xem"
   - Mục tiêu "Tôi muốn học hát":
     * 5 phút: "Chọn 1 bài hát dễ hát hợp giọng để dùng làm bài tập đầu tiên"
     * 10–15 phút: "Tập 1 bài khởi động thanh nhạc ngắn hoặc hát nhẩm theo đoạn điệp khúc"
     * 20 phút: "Thu âm thử 1 đoạn bài hát vừa chọn bằng điện thoại để nghe lại cao độ"
   - Mục tiêu "Tập chạy bộ 5km":
     * 5 phút: "Chuẩn bị sẵn giày chạy và bộ đồ thể thao đặt cạnh cửa cho buổi tới"
     * 10–15 phút: "Đi bộ nhanh kết hợp chạy nhẹ 1km quanh sân gần nhà để làm quen nhịp thở"
     * 20 phút: "Chạy chậm xen kẽ đi bộ theo quãng 2 phút chạy - 1 phút đi bộ trong 20 phút"
8. ĐÁNH GIÁ MỨC ĐỘ KHỚP 3 ĐỊNH HƯỚNG (alignment & suggestedNewPriority):
   - Đối chiếu mục tiêu người dùng nhập với danh sách 3 định hướng hiện tại của họ. KHÔNG ép ghép gượng một mục tiêu vào "Học kỹ năng mới" nếu bản chất là rèn thể chất/sức khỏe/giấc ngủ/tinh thần/gia đình/vui chơi, trừ khi danh sách định hướng có thẻ khớp đúng lĩnh vực đó.
   - Đặt "alignment": "matched" và "suggestedNewPriority": "" nếu mục tiêu liên quan tự nhiên, trực tiếp tới ÍT NHẤT 1 định hướng trong danh sách (ví dụ: học ngoại ngữ/UI/Figma/tiếng Anh/Excel -> "Học kỹ năng mới"; tiết kiệm/freelance/kiếm thu nhập -> "Tự chủ tài chính"; giảm stress/nghỉ ngơi tinh thần/thiền -> "Bình an & bớt áp lực"), hoặc khi mục tiêu quá ngắn/mơ hồ.
   - Đặt "alignment": "off_track" khi mục tiêu RÕ RÀNG thuộc mảng khác ngoài 3 định hướng hiện tại (ví dụ: danh sách hiện tại chỉ có ['Bình an & bớt áp lực', 'Tự chủ tài chính', 'Học kỹ năng mới'] nhưng mục tiêu lại là: "Tập chạy bộ 5km", "Ngủ đủ 7 tiếng mỗi tối", "Tự nấu bữa cơm cho gia đình", "Tập hát cho vui", "Chơi guitar giải trí").
   - Khi "alignment": "off_track", gợi ý "suggestedNewPriority" là nhãn ngắn tiếng Việt <= 24 ký tự phản ánh đúng nhóm ưu tiên mới (ưu tiên các nhãn tự nhiên như "Sức khỏe & ngủ đủ giấc", "Sáng tạo & biểu diễn", "Sáng tạo & sở thích riêng", "Gắn kết gia đình", "Tạo giá trị có ích"). Khi "matched", để "suggestedNewPriority": "".
   - TUYỆT ĐỐI KHÔNG dùng từ "AI", "Đợt", "buông nhẹ" trong bất kỳ bước hay nhãn định hướng nào trả về.
`.trim();

    const avoidList = [...existingSteps, ...previousSuggestions];

    const input =
      `Mục tiêu người dùng nhập (ƯU TIÊN SỐ 1 — mọi bước phải bám sát 100%): "${rawGoalTitle}".\n` +
      `Người dùng thuộc Nhóm ${archetype}.\n` +
      `Danh sách 3 định hướng của người dùng (CHỈ dùng để chọn suggestedPriority và đánh giá alignment): ${orientations.join(', ') || fallbackPriority}.\n` +
      `Lần gợi ý thứ: ${variantSeed + 1}.\n` +
      `Các bước đã có hoặc vừa hiển thị trước đó (BẮT BUỘC đề xuất ý tưởng MỚI KHÁC BIỆT, không lặp lại): ${avoidList.length > 0 ? avoidList.join(' | ') : 'Chưa có'}.\n` +
      `Hãy trả về JSON gồm suggestedPriority (khớp đúng 1 định hướng nếu matched), alignment ("matched" hoặc "off_track"), suggestedNewPriority (<= 24 ký tự nếu off_track, rỗng nếu matched), và đúng 3 bước cho "5 phút", "10–15 phút", "20 phút".`;

    const result = await generateStructuredJSON<{
      suggestedPriority?: string;
      alignment?: 'matched' | 'off_track';
      suggestedNewPriority?: string;
      steps?: Array<{ durationLabel: string; title: string }>;
    }>({
      systemInstruction,
      timeoutMs: 12000,
      thinkingLevel: 'minimal',
      input,
      schema: {
        type: 'object',
        properties: {
          suggestedPriority: { type: 'string' },
          alignment: { type: 'string', enum: ['matched', 'off_track'] },
          suggestedNewPriority: {
            type: 'string',
            description: 'Nhãn định hướng mới ngắn <= 24 ký tự nếu alignment là off_track, để chuỗi rỗng nếu matched',
          },
          steps: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                durationLabel: { type: 'string', enum: ['5 phút', '10–15 phút', '20 phút'] },
                title: {
                  type: 'string',
                  description: 'Hành động cụ thể phục vụ trực tiếp mục tiêu người dùng, gọn 7–15 từ',
                },
              },
              required: ['durationLabel', 'title'],
            },
          },
        },
        required: ['suggestedPriority', 'alignment', 'suggestedNewPriority', 'steps'],
      },
    });

    if (!result || !Array.isArray(result.data.steps) || result.data.steps.length === 0) {
      return NextResponse.json({
        source: process.env.GEMINI_API_KEY ? 'fallback' : 'mock',
        ...fallback,
      });
    }

    const stepMap = new Map<DurationLabel, string>();
    for (const item of result.data.steps) {
      const dur = item?.durationLabel as DurationLabel;
      const title = typeof item?.title === 'string' ? stripBannedCopy(item.title.trim()) : '';
      if (DURATIONS.includes(dur) && title) {
        stepMap.set(dur, title);
      }
    }

    const normalizedSteps = DURATIONS.map((dur, idx) => ({
      durationLabel: dur,
      title: stepMap.get(dur) || fallback.steps[idx].title,
    }));

    const alignment: 'matched' | 'off_track' =
      orientations.length > 0 && result.data.alignment === 'off_track' ? 'off_track' : 'matched';
    const rawNewPriority = stripBannedCopy(String(result.data.suggestedNewPriority || '').trim()).slice(0, 24);
    const suggestedNewPriority =
      alignment === 'off_track' &&
      rawNewPriority &&
      !orientations.some((o) => o.toLowerCase() === rawNewPriority.toLowerCase())
        ? rawNewPriority
        : null;

    const rawPriority = String(result.data.suggestedPriority || '').trim();
    const matchedPriority =
      alignment === 'off_track'
        ? ''
        : orientations.length > 0
          ? orientations.find((o) => o.toLowerCase() === rawPriority.toLowerCase()) || fallbackPriority
          : rawPriority || fallbackPriority;

    return NextResponse.json({
      source: result.source,
      suggestedPriority: matchedPriority,
      alignment,
      suggestedNewPriority,
      steps: normalizedSteps,
    });
  } catch {
    return NextResponse.json({
      source: 'fallback',
      ...buildGoalFallback(rawGoalTitle, fallbackPriority),
    });
  }
}
