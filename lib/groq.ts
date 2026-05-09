import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const MODEL = "llama-3.3-70b-versatile";

export async function streamCodeReview(
  code: string,
  language: string
): Promise<ReadableStream<Uint8Array>> {
  const stream = await groq.chat.completions.create({
    model: MODEL,
    temperature: 0.3,
    stream: true,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are a senior software engineer performing a thorough code review.
Analyze the provided ${language} code and return ONLY valid JSON with this exact shape:
{
  "quality_score": <integer 0-100>,
  "summary": "<2-3 sentence overall assessment>",
  "issues": [
    {
      "severity": "critical" | "warning" | "info",
      "title": "<short issue title>",
      "description": "<clear explanation and how to fix>"
    }
  ],
  "security_risks": ["<risk>"],
  "performance_tips": ["<tip>"],
  "refactored_code": "<improved version of the code>",
  "verdict": "<one sentence overall verdict>"
}
Rules:
- quality_score: 0-40 = poor, 41-60 = average, 61-80 = good, 81-100 = excellent
- issues: max 5, ordered by severity (critical first)
- security_risks: max 3, empty array [] if none
- performance_tips: max 3, empty array [] if none
- refactored_code: always provide a cleaner version, even if score is high
- Be specific, actionable and constructive`,
      },
      {
        role: "user",
        content: `Language: ${language}\n\nCode:\n\`\`\`${language}\n${code}\n\`\`\``,
      },
    ],
  });

  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content ?? "";
        if (text) controller.enqueue(encoder.encode(text));
      }
      controller.close();
    },
  });
}
