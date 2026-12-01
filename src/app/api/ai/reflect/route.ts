import { NextRequest, NextResponse } from 'next/server';
import { generateStructuredJSON, JOMO_BASE_SYSTEM_PROMPT } from '@/lib/ai-client';
import { stripBannedCopy } from '@/data/jomo-data';

const STATIC_SUMMARY =
  'Bạn đã biết dừng lại đúng lúc trước những cơn cuốn theo và giữ được nhịp bước thật vững. Đi từng chặng vừa sức thế này là đủ tốt cho đường dài.';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const archetype = String(body.archetype || 'B');
    const completedSteps = Number(body.completedSteps || 0);
    const cooledFomoCount = Number(body.cooledFomoCount || 0);
    const completedPhasesCount = Number(body.completedPhasesCount ?? body.restDaysCount ?? 0);

    const result = await generateStructuredJSON<{ summary?: string }>({
      systemInstruction: `${JOMO_BASE_SYSTEM_PROMPT}\n6. Viết đúng 2 câu ngắn ấm áp ghi nhận nhịp riêng của bạn dựa trên số liệu thật. Tuyệt đối KHÔNG so sánh với người khác, KHÔNG nói "còn ít quá", KHÔNG nhắc từ "AI", "Đợt" hay "buông nhẹ".`,
      timeoutMs: 6500,
      input: `Nhóm ${archetype}. Thống kê hiện tại: ${completedSteps} bước nhỏ đã xong, ${cooledFomoCount} cơn FOMO đã hạ nhiệt, ${completedPhasesCount} chặng đã hoàn thành.`,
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
      summary: stripBannedCopy(result.data.summary.trim()),
    });
  } catch {
    return NextResponse.json({ source: 'fallback', summary: STATIC_SUMMARY });
  }
}
