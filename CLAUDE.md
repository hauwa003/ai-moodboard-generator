# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Start dev server (port 3000)
- `npm run build` — Production build
- `npm run lint` — ESLint
- `npx vercel` — Deploy to Vercel

## Architecture

Next.js 16 App Router project. Single-page app with one API route.

**Data flow:** User uploads image → client validates file → `POST /api/generate` validates server-side, converts to base64, calls OpenAI Vision (gpt-4o) for style analysis → returns moodboard JSON → client extracts colors from image via canvas pixel sampling → renders full moodboard → user exports as PNG/PDF.

**Key split:** Color extraction is entirely client-side (`src/lib/colors.ts` uses canvas downsampling + quantization). AI analysis is server-side and optional — if `OPENAI_API_KEY` is missing or the API call fails, the route returns sensible defaults (generic style description, random font pairing from a curated pool of 6).

**File validation** runs in both places: client (`src/lib/validation.ts`) for fast feedback, server (`src/app/api/generate/route.ts`) for security. Allowed: PNG/JPG/WEBP, max 10MB.

**Export** uses dynamic imports of `html2canvas` and `jspdf` to capture the `#moodboard-export` DOM element.

## Environment

- `OPENAI_API_KEY` — Optional. Enables AI vision analysis. App works without it using defaults.

## Design Direction

- Dark theme: background `#0F0F10`, foreground `#F9F9F9`
- Animations defined in `globals.css`: `fadeInUp`, `fadeIn`
- Components use white-with-opacity for text hierarchy (`text-white/90`, `text-white/40`, etc.)
- Path alias: `@/*` maps to `./src/*`

## Key Decisions

- No user accounts or persistent storage in MVP — moodboards exist only in session
- All components are client components (`"use client"`)
- Typography pairings are a static pool in the API route, not AI-generated
- Inspiration references are currently placeholders (no real image URLs)
