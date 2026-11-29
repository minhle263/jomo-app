import { NextRequest, NextResponse } from 'next/server';
import { generateStructuredJSON, JOMO_BASE_SYSTEM_PROMPT } from '@/lib/ai-client';

interface ActiveGoalInput {
  id: string;
  title: string;
  steps: Array<{
    id: string;
    title: string;
    durationLabel: string;
    scheduleLabel: string;
    done: boolean;
  }>;
}

export async function POST(req: NextRequest) {
  let fallbackTarget: { goalId: string; stepId: string; title: string } | null = null;

  try {
    const body = await req.json();
    const archetype = String(body.archetype || 'B');
    const activeGoals: ActiveGoalInput[] = Array.isArray(body.activeGoals) ? body.activeGoals : [];

    for (const goal of activeGoals) {
      const pending = (goal.steps || []).find((s) => !s.done);
      if (pending) {
        fallbackTarget = { goalId: goal.id, stepId: pending.id, title: pending.title };
        break;
      }
    }

    if (!fallbackTarget) {
      return NextResponse.json({ source: 'none', suggestion: null });
    }

    const staticSuggestion = {
      message: `Hôm nay cứ nghỉ ngơi nhé. Bạn có thể dời nhẹ bước "${fallbackTarget.title}" sang Sáng ngày kia để ngày mai đỡ ngợp.`,
      suggestedGoalId: fallbackTarget.goalId,
      suggestedStepId: fallbackTarget.stepId,
      newScheduleLabel: 'Sáng ngày kia',
    };

    const compactList = activeGoals
      .map(
        (g) =>
          `Goal "${g.title}" (${g.id}): ` +
          g.steps
            .filter((s) => !s.done)
            .map((s) => `[${s.id}: "${s.title}" - ${s.scheduleLabel}]`)
            .join(', '),
      )
      .join('\n');

    const result = await generateStructuredJSON<{
      message?: string;
      suggestedGoalId?: string;
      suggestedStepId?: string;
      newScheduleLabel?: string;
    }>({
      systemInstruction: `${JOMO_BASE_SYSTEM_PROMPT}\n5. Người dùng vừa chọn Ngày nghỉ hợp lệ vì mệt. Chọn 1 bước chưa xong phù hợp nhất để gợi ý dời nhẹ sang ngày thoáng hơn ("Ngày kia" hoặc "Cuối tuần nhẹ"), lời nhắn 1-2 câu dịu êm.`,
      timeoutMs: 6500,
      input: `Nhóm ${archetype}. Các bước đang còn:\n${compactList}`,
      schema: {
        type: 'object',
        properties: {
          message: { type: 'string' },
          suggestedGoalId: { type: 'string' },
          suggestedStepId: { type: 'string' },
          newScheduleLabel: { type: 'string' },
        },
        required: ['message', 'suggestedGoalId', 'suggestedStepId', 'newScheduleLabel'],
      },
    });

    if (!result?.data.message?.trim() || !result.data.suggestedStepId) {
      return NextResponse.json({
        source: process.env.GEMINI_API_KEY ? 'fallback' : 'mock',
        suggestion: staticSuggestion,
      });
    }

    const validGoal = activeGoals.find((g) => g.id === result.data.suggestedGoalId);
    const validStep = validGoal?.steps.find((s) => s.id === result.data.suggestedStepId && !s.done);

    if (!validGoal || !validStep) {
      return NextResponse.json({
        source: 'fallback',
        suggestion: staticSuggestion,
      });
    }

    return NextResponse.json({
      source: result.source,
      suggestion: {
        message: result.data.message.trim(),
        suggestedGoalId: validGoal.id,
        suggestedStepId: validStep.id,
        newScheduleLabel: result.data.newScheduleLabel?.trim() || 'Sáng ngày kia',
      },
    });
  } catch {
    return NextResponse.json({
      source: 'fallback',
      suggestion: fallbackTarget
        ? {
            message: `Hôm nay bạn cứ nghỉ ngơi. Dời nhẹ bước "${fallbackTarget.title}" sang Sáng ngày kia nhé?`,
            suggestedGoalId: fallbackTarget.goalId,
            suggestedStepId: fallbackTarget.stepId,
            newScheduleLabel: 'Sáng ngày kia',
          }
        : null,
    });
  }
}
