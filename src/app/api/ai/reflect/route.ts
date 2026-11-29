import { NextRequest, NextResponse } from 'next/server';
import { generateStructuredJSON, JOMO_BASE_SYSTEM_PROMPT } from '@/lib/ai-client';

const STATIC_SUMMARY =
  'Bạn đã biết dừng lại đúng lúc trước những cơn cuốn theo và chừa chỗ nghỉ cho mình. Giữ nhịp vừa sức này là đủ tốt cho chặng đường dài.';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const archetype = String(body.archetype || 'B');
    const completedSteps = Number(body.completedSteps || 0);
    const cooledFomoCount = Number(body.cooledFomoCount || 0);
    const restDaysCount = Number(body.restDaysCount || 0);

    const result = await generateStructuredJSON<{ summary?: string }>({
      systemInstruction: `${JOMO_BASE_SYSTEM_PROMPT}\n5. Viết đúng 2 câu ngắn ấm áp ghi nhận nhịp riêng của bạn dựa trên số liệu thật. Tuyệt đối KHÔNG so sánh với người khác hay nói "còn ít quá".`,
      timeoutMs: 6500,
      input: `Nhóm ${archetype}. Thống kê hiện tại: ${completedSteps} bước nhỏ đã xong, ${cooledFomoCount} cơn FOMO đã hạ nhiệt, ${restDaysCount} ngày nghỉ hợp lệ.`,
      schema: {
        type: 'object',
        properties: {
          summary: {
            type: 'string',
            description: '2 câu ngắn đồng hành ấm áp, không phán xét, không so sánh',
          },
        },
        required: ['summary'],
      },
    });

    if (!result?.data.summary?.trim()) {
      return NextResponse.json({
        source: process.env.GEMINI_API_KEY ? 'fallback' : 'mock',
        summary: STATIC_SUMMARY,
      });
    }

    return NextResponse.json({
      source: result.source,
      summary: result.data.summary.trim(),
    });
  } catch {
    return NextResponse.json({ source: 'fallback', summary: STATIC_SUMMARY });
  }
}
