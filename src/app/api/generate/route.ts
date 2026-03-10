import { NextRequest, NextResponse } from "next/server";

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
const MAX_SIZE = 10 * 1024 * 1024;

// Font pairings pool for suggestions
const FONT_PAIRINGS = [
  { heading: "Space Grotesk", body: "Inter", mono: "JetBrains Mono" },
  { heading: "Playfair Display", body: "Source Sans 3", mono: "Fira Code" },
  { heading: "Sora", body: "DM Sans", mono: "IBM Plex Mono" },
  { heading: "Clash Display", body: "General Sans", mono: "Commit Mono" },
  { heading: "Cabinet Grotesk", body: "Satoshi", mono: "JetBrains Mono" },
  { heading: "Fraunces", body: "Outfit", mono: "Fira Code" },
];

export async function POST(req: NextRequest) {
  try {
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

    const apiKey = process.env.OPENAI_API_KEY;

    if (apiKey) {
      try {
        const aiResult = await analyzeWithAI(base64, file.type, apiKey);
        styleDescription = aiResult.styleDescription;
        if (aiResult.inspirations?.length) {
          inspirations = aiResult.inspirations;
        }
      } catch {
        // AI failed — continue with defaults
        console.error("AI analysis failed, using defaults");
      }
    }

    const moodboard = {
      id: crypto.randomUUID(),
      imageUrl: dataUrl,
      styleDescription,
      palette: [], // extracted client-side from the image
      typography,
      inspirations,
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
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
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
  });

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || "";
  return JSON.parse(content);
}

function getDefaultInspirations() {
  return [
    { url: "", category: "UI Layout", alt: "Clean dashboard interface" },
    { url: "", category: "Typography", alt: "Bold editorial type pairing" },
    { url: "", category: "Photography", alt: "High contrast lifestyle shot" },
    { url: "", category: "Pattern", alt: "Geometric abstract pattern" },
  ];
}
