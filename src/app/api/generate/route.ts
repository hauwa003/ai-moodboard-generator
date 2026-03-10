import { NextRequest, NextResponse } from "next/server";
import { ALLOWED_TYPES, MAX_SIZE, FONT_PAIRINGS } from "@/lib/constants";

// --- Rate limiter (in-memory, per IP) ---
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60_000;

let lastCleanup = Date.now();

function isRateLimited(ip: string): boolean {
  const now = Date.now();

  // Lazy cleanup of stale entries (every 5 minutes)
  if (now - lastCleanup > 5 * 60_000) {
    lastCleanup = now;
    for (const [key, entry] of rateLimitMap) {
      if (now > entry.resetAt) rateLimitMap.delete(key);
    }
  }

  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }

  entry.count++;
  return entry.count > RATE_LIMIT;
}

export async function POST(req: NextRequest) {
  try {
    // Rate limit check
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("image") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type" },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "File too large. Maximum 10MB." },
        { status: 400 }
      );
    }

    // Convert file to base64 for AI vision API
    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    const dataUrl = `data:${file.type};base64,${base64}`;

    // Try AI analysis, fall back to defaults if no API key
    let styleDescription =
      "Modern minimalist design with clean lines and balanced composition.";
    let inspirations = getDefaultInspirations();
    const typography =
      FONT_PAIRINGS[Math.floor(Math.random() * FONT_PAIRINGS.length)];
    let notice: string | undefined;

    const apiKey = process.env.OPENAI_API_KEY;

    if (apiKey) {
      try {
        const aiResult = await analyzeWithAI(base64, file.type, apiKey);
        styleDescription = aiResult.styleDescription || styleDescription;
        if (aiResult.inspirations?.length) {
          inspirations = aiResult.inspirations;
        }
      } catch (err) {
        console.error("AI analysis failed, using defaults:", err);
        notice = "AI analysis unavailable — showing default suggestions.";
      }
    }

    const moodboard = {
      id: crypto.randomUUID(),
      imageUrl: dataUrl,
      styleDescription,
      palette: [], // extracted client-side from the image
      typography,
      inspirations,
      ...(notice ? { notice } : {}),
    };

    return NextResponse.json(moodboard);
  } catch {
    return NextResponse.json(
      { error: "Processing failed. Please try again." },
      { status: 500 }
    );
  }
}

async function analyzeWithAI(
  base64: string,
  mimeType: string,
  apiKey: string
) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `Analyze this image as a design reference. Return JSON only with this exact structure:
{
  "styleDescription": "A 1-2 sentence description of the visual style, mood, and design direction",
  "inspirations": [
    { "category": "category name", "alt": "short description" },
    { "category": "category name", "alt": "short description" },
    { "category": "category name", "alt": "short description" },
    { "category": "category name", "alt": "short description" }
  ]
}
Categories should be from: UI Layout, Texture, Photography, Pattern, Typography, Illustration, Motion, Iconography.
Return ONLY the JSON, no markdown.`,
                },
                {
                  type: "image_url",
                  image_url: { url: `data:${mimeType};base64,${base64}` },
                },
              ],
            },
          ],
          max_tokens: 500,
        }),
        signal: controller.signal,
      }
    );

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    // Strip markdown code fences if present
    const cleaned = content.replace(/```json?\s*/g, "").replace(/```\s*/g, "").trim();
    const parsed = JSON.parse(cleaned);

    // Validate shape
    if (
      typeof parsed.styleDescription !== "string" ||
      !Array.isArray(parsed.inspirations)
    ) {
      throw new Error("Invalid AI response shape");
    }

    return parsed;
  } finally {
    clearTimeout(timeout);
  }
}

function getDefaultInspirations() {
  return [
    { category: "UI Layout", alt: "Clean dashboard interface" },
    { category: "Typography", alt: "Bold editorial type pairing" },
    { category: "Photography", alt: "High contrast lifestyle shot" },
    { category: "Pattern", alt: "Geometric abstract pattern" },
  ];
}
