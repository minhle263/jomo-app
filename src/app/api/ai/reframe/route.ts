import { NextRequest, NextResponse } from 'next/server';
import { generateStructuredJSON, JOMO_BASE_SYSTEM_PROMPT } from '@/lib/ai-client';
import { stripBannedCopy } from '@/data/jomo-data';

const FALLBACK_BY_OUTCOME: Record<string, string> = {
  'FL.03b':
    'Lúc đang mỏi mệt hoặc thấy áp lực, cất tạm 72 giờ giúp lòng dịu lại rồi hãy quyết định tiếp.',
  'FL.03c':
    'Ý định này đáng thử, nhưng giữ chỗ vừa sức lúc này sẽ giúp bạn không bị kiệt sức giữa chừng.',
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const goalTitle = String(body.goalTitle || '').trim();
    const archetype = String(body.archetype || 'B');
    const outcome = String(body.outcome || 'FL.03b');
    const s1 = Number(body.s1 || 4);
    const s2 = Number(body.s2 || 4);

    const staticMessage = FALLBACK_BY_OUTCOME[outcome] || FALLBACK_BY_OUTCOME['FL.03b'];
    if (!goalTitle) {
      return NextResponse.json({ source: 'fallback', message: staticMessage });
    }

    const result = await generateStructuredJSON<{ message?: string }>({
      systemInstruction: `${JOMO_BASE_SYSTEM_PROMPT}\n6. Viết đúng 1 câu phản chiếu hạ nhiệt tối đa 25 từ lúc 22h đêm, công nhận cảm xúc thật rồi nhắc tạm gác nhẹ hoặc chừa chỗ thở. KHÔNG dùng từ "AI", "Đợt" hay "buông nhẹ".`,
      timeoutMs: 8000,
      thinkingLevel: 'minimal',
      input: `Nhóm ${archetype}, nhánh ${outcome}, điểm nguồn ý định S1=${s1}/5, độ dày lịch S2=${s2}/5. Ý định vừa nhập: "${goalTitle}".`,
      schema: {
        type: 'object',
        properties: {
          message: {
            type: 'string',
            description: '1 câu đồng cảm dịu nhẹ tối đa 25 từ bằng tiếng Việt',
          },
        },
        required: ['message'],
      },
    });

    if (!result?.data.message?.trim()) {
      return NextResponse.json({
        source: process.env.GEMINI_API_KEY ? 'fallback' : 'mock',
        message: staticMessage,
      });
    }

    return NextResponse.json({
      source: result.source,
      message: stripBannedCopy(result.data.message.trim()),
    });
  } catch {
    return NextResponse.json({
      source: 'fallback',
      message: FALLBACK_BY_OUTCOME['FL.03b'],
    });
  }
}
