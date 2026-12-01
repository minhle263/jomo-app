import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export const JOMO_BASE_SYSTEM_PROMPT = `
Bạn là người đồng hành dịu nhẹ trong app JOMO: Joy of Missing Out.
Quy tắc BẮT BUỘC:
1. Xưng "mình – bạn", giọng ấm áp, đồng cảm, không phán xét.
2. Cấm từ gây áp lực hoặc thúc ép ("nhanh", "cấp tốc", "tụt hậu", "phải làm ngay", "thất bại", "lười").
3. KHÔNG đưa lời khuyên y khoa, chẩn đoán tâm lý hay trị liệu.
4. Chỉ trả về đúng JSON hợp lệ theo schema được yêu cầu.
5. Tuyệt đối không tự xưng là AI, không nhắc tới "AI" hay "trí tuệ nhân tạo" trong nội dung trả về (trừ khi chính người dùng chủ động nhập từ đó). Không dùng từ "Đợt" (luôn dùng "Chặng") và tuyệt đối không dùng từ "buông nhẹ".`.trim();

interface StructuredPromptParams {
  systemInstruction: string;
  input: string;
  schema: Record<string, unknown>;
  timeoutMs?: number;
  thinkingLevel?: 'minimal' | 'low';
}

function parseJsonSafe<T>(rawText: string): T | null {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!cleaned) return null;
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}

async function callVertexExpress<T>(
  apiKey: string,
  params: StructuredPromptParams,
): Promise<{ data: T; source: 'ai' } | null> {
  const { systemInstruction, input, schema, timeoutMs = 4000, thinkingLevel = 'minimal' } = params;
  const ai = new GoogleGenAI({ vertexai: true, apiKey });
  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash',
    contents: input,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseJsonSchema: schema,
      thinkingConfig: {
        thinkingLevel: thinkingLevel === 'low' ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL,
      },
      abortSignal: AbortSignal.timeout(timeoutMs),
    },
  });
  if (!response.text) return null;
  const parsed = parseJsonSafe<T>(response.text);
  return parsed ? { data: parsed, source: 'ai' } : null;
}

async function callInteractionsApi<T>(
  apiKey: string,
  params: StructuredPromptParams,
): Promise<{ data: T; source: 'ai' } | null> {
  const { systemInstruction, input, schema, timeoutMs = 4000, thinkingLevel = 'minimal' } = params;
  const ai = new GoogleGenAI({ apiKey });
  const interaction = await Promise.race([
    ai.interactions.create({
      model: process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite',
      system_instruction: systemInstruction,
      input,
      generation_config: {
        thinking_level: thinkingLevel,
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    }),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('AI_TIMEOUT')), timeoutMs),
    ),
  ]);

  if (!interaction.output_text) return null;
  const parsed = parseJsonSafe<T>(interaction.output_text);
  return parsed ? { data: parsed, source: 'ai' } : null;
}

/**
 * Thử Gemini Interactions API (`gemini-3.5-flash-lite`) trước (tương thích cả key `AIza...`
 * lẫn unified Google key `AQ.`); chỉ chuyển sang Vertex Express nếu đặt `GOOGLE_GENAI_USE_VERTEXAI=true`
 * hoặc khi key `AQ.` bị từ chối ở endpoint chuẩn.
 */
export async function generateStructuredJSON<T>(
  params: StructuredPromptParams,
): Promise<{ data: T; source: 'ai' } | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  if (process.env.GOOGLE_GENAI_USE_VERTEXAI === 'true') {
    try {
      return await callVertexExpress<T>(apiKey, params);
    } catch {
      return null;
    }
  }

  try {
    return await callInteractionsApi<T>(apiKey, params);
  } catch (err) {
    const isTimeout = err instanceof Error && err.message === 'AI_TIMEOUT';
    if (!isTimeout && apiKey.startsWith('AQ.')) {
      try {
        return await callVertexExpress<T>(apiKey, params);
      } catch {
        return null;
      }
    }
    return null;
  }
}
