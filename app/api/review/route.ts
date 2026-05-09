import { NextRequest } from "next/server";
import { streamCodeReview } from "@/lib/groq";

export async function POST(req: NextRequest) {
  try {
    const { code, language } = await req.json() as { code: string; language: string };
    if (!code?.trim()) {
      return new Response("code is required", { status: 400 });
    }

    const stream = await streamCodeReview(code, language ?? "javascript");

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "Cache-Control": "no-cache",
      },
    });
  } catch (err) {
    console.error(err);
    return new Response("Review failed", { status: 500 });
  }
}
