import OpenAI from "openai";

const LLM_BASE_URL = process.env.LLM_BASE_URL || "http://192.168.68.120:1234/v1";
const LLM_MODEL = process.env.LLM_MODEL || "nvidia/llama-3.3-nemotron-super-49b-v1";

const client = new OpenAI({ baseURL: LLM_BASE_URL, apiKey: "not-needed" });

export interface SummaryResult {
  summary: string;
  key_concepts: string;
  business_relevance: string;
  tags: string[];
  asset_classes: string[];
  strategy_types: string[];
}

export async function summarizeContent(title: string, content: string, source: string): Promise<SummaryResult> {
  const truncated = content.length > 12000 ? content.slice(0, 12000) + "..." : content;

  const prompt = `You are a trading research analyst at an algorithmic trading company. Analyze the following content and provide a structured summary.

Title: ${title}
Source: ${source}
Content:
${truncated}

Respond in EXACTLY this JSON format (no other text):
{
  "summary": "2-3 sentence summary of the key points",
  "key_concepts": "comma-separated list of key technical/trading concepts discussed",
  "business_relevance": "1-2 sentences on how this relates to algorithmic trading, risk management, or market strategy",
  "tags": ["tag1", "tag2", "tag3"],
  "asset_classes": ["equities", "crypto", etc. - only include if actually discussed],
  "strategy_types": ["momentum", "mean-reversion", etc. - only include if actually discussed]
}`;

  const response = await client.chat.completions.create({
    model: LLM_MODEL,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.3,
    max_tokens: 1000,
  });

  const text = response.choices[0]?.message?.content?.trim() || "";

  // Extract JSON from response (handle markdown code blocks)
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return {
      summary: text.slice(0, 500),
      key_concepts: "",
      business_relevance: "",
      tags: [],
      asset_classes: [],
      strategy_types: [],
    };
  }

  try {
    const parsed = JSON.parse(jsonMatch[0]);
    return {
      summary: parsed.summary || "",
      key_concepts: parsed.key_concepts || "",
      business_relevance: parsed.business_relevance || "",
      tags: Array.isArray(parsed.tags) ? parsed.tags : [],
      asset_classes: Array.isArray(parsed.asset_classes) ? parsed.asset_classes : [],
      strategy_types: Array.isArray(parsed.strategy_types) ? parsed.strategy_types : [],
    };
  } catch {
    return {
      summary: text.slice(0, 500),
      key_concepts: "",
      business_relevance: "",
      tags: [],
      asset_classes: [],
      strategy_types: [],
    };
  }
}
