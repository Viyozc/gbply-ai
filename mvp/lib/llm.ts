/**
 * LLM 调用封装 —— OpenAI 兼容接口，默认 DeepSeek。
 * 仅服务端使用（API route / 服务端脚本），密钥不进浏览器。
 *
 * 成本参考：deepseek-chat ~$0.014 / 1K 输出 token，单次 GBP 内容生成 < $0.02。
 */

const API_KEY = process.env.LLM_API_KEY;
const BASE_URL = process.env.LLM_BASE_URL ?? "https://api.deepseek.com/v1";
const MODEL = process.env.LLM_MODEL ?? "deepseek-chat";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export function isLLMConfigured(): boolean {
  return Boolean(API_KEY);
}

export async function chat(
  messages: ChatMessage[],
  opts?: { temperature?: number; maxTokens?: number }
): Promise<string> {
  if (!API_KEY) throw new Error("LLM_API_KEY 未配置");

  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: opts?.temperature ?? 0.7,
      max_tokens: opts?.maxTokens ?? 1400,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`LLM 调用失败 ${res.status}: ${err.slice(0, 300)}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() ?? "";
}

/**
 * 生成一组 GBP 优化内容：Google Posts / Q&A / 描述 / 属性建议 / 评论回复。
 * 让模型以 JSON 返回，失败时做容错。
 */
export async function generateGbpContent(input: {
  businessName: string;
  category: string;
  city: string;
  notes?: string;
}): Promise<GeneratedGbp> {
  const system = `You are an expert Google Business Profile (GBP) optimizer for local service businesses.
Return ONLY valid JSON with these keys:
{
  "posts": string[3] (ready-to-publish Google Posts, each <=300 chars, include a clear call to action),
  "qa": { "question": string, "answer": string }[3] (anticipate real customer questions, answer helpfully with local flavor),
  "description": string (150-250 chars, mention the service, service area/city, and differentiators),
  "attributes": string[5] (suggested GBP attributes to enable, e.g. "Women-led", "Wheelchair accessible"),
  "reviewReply": string (a warm, professional template reply to a 5-star review, <=200 chars)
}`;

  const user = `Business name: ${input.businessName}
Category: ${input.category}
City / service area: ${input.city}
Extra notes: ${input.notes ?? "none"}`;

  const raw = await chat(
    [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    { temperature: 0.8, maxTokens: 1500 }
  );

  return parseGbp(raw);
}

export type GeneratedGbp = {
  posts: string[];
  qa: { question: string; answer: string }[];
  description: string;
  attributes: string[];
  reviewReply: string;
};

function parseGbp(raw: string): GeneratedGbp {
  const json = raw.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(json) as GeneratedGbp;
  } catch {
    return {
      posts: [raw.slice(0, 280)],
      qa: [],
      description: raw.slice(0, 240),
      attributes: [],
      reviewReply: "",
    };
  }
}
