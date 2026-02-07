import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const MODEL = "claude-haiku-4-20250414";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  content: string;
  inputTokens: number;
  outputTokens: number;
}

export async function sendChatMessage(
  systemPrompt: string,
  messages: ChatMessage[],
  maxTokens: number = 2048
): Promise<ChatResponse> {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system: systemPrompt,
    messages: messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  });

  const textBlock = response.content.find((block) => block.type === "text");
  const content = textBlock ? textBlock.text : "";

  return {
    content,
    inputTokens: response.usage.input_tokens,
    outputTokens: response.usage.output_tokens,
  };
}

export function calculateCostCents(
  inputTokens: number,
  outputTokens: number
): number {
  const inputPrice = Number(process.env.INPUT_TOKEN_PRICE_CENTS) || 3;
  const outputPrice = Number(process.env.OUTPUT_TOKEN_PRICE_CENTS) || 15;

  // Price is per 1K tokens, stored in cents
  const inputCost = (inputTokens / 1000) * inputPrice;
  const outputCost = (outputTokens / 1000) * outputPrice;

  return Math.round((inputCost + outputCost) * 100) / 100; // round to 2 decimal places
}
