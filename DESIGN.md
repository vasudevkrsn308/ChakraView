# ChakraView — Design System

> Status: **v0.1 — approved by owner 2026-12-04** · Source of truth for all visual and UX decisions.
> Read with PRD.md. Tokens defined here are implemented once in `web/src/styles/tokens.css` and nowhere else.

---

## 1. Direction: "Ink & Chakra"

The supplied logo is the brief: a hand-printed **oxblood serpent-spiral on warm paper**, with rock-art dots. It is organic, Indian, protective and calm, not neon "hacker". The identity builds from that:

- **Paper and ink, not glass and glow.** Warm off-white surfaces, near-black ink text, one oxblood brand colour used sparingly.
- **The spiral is the motif, and it does work.** Concentric rings are the analysis progress indicator (each ring is one check layer: format → reputation → heuristics → AI). The logo's three/four dots become step markers and list bullets in reports.
- **Evidence looks like evidence.** Reports use a document-like layout with mono-set technical values, margin labels for source type, and clear "verified vs inferred" marks, like an annotated case file rather than a dashboard of gauges.
- **Night mode is "ink on slate"**, not black-with-neon. It is used for the authenticated workspace by default and is user-switchable everywhere.

**Avoid:** neon/cyan glows, matrix rain, terminal mockups, floating orbs, random gradients, 3-card repetition, fake testimonials/stats, emoji-as-icons, "100% safe".

## 2. Logo usage

| Asset | Source | Use |
|---|---|---|
| `chakraview-intro.mp4` (1920×1080, 10 s, H.264, no audio) | Owner-supplied | Intro sequence only. Served as `brand/intro.mp4` (2 MB) to screens ≥1280 px; smaller screens get `intro-720.webm` (VP9 CRF 38, ~270 KB) or `intro-720.mp4` (H.264 CRF 26, faststart, ~330 KB). SSIM vs original 0.987 (2026-12-05). |
| `chakraview-logo-paper.jpg` (736×859) | Owner-supplied | Source for derived marks below |
| `mark.svg` (derived, traced) | **Requires owner approval of trace** | Nav, favicon, footer, loaders |
| `mark-on-dark.svg` | Same shape, paper colour fill | Dark surfaces |
| `og-image.png` 1200×630 | Composed from original photo + wordmark | Social sharing |

Rules: never stretch, never recolour beyond oxblood `--brand-600` / paper `--paper-50` / ink `--ink-900`; clear space = height of the head circle on all sides; minimum height 24 px (nav), favicon uses head + spiral only at 32 px. Until the SVG trace is approved, use a cropped, background-removed raster of the original.

Wordmark: "ChakraView", exact capitalisation, set in IBM Plex Sans SemiBold, letter-spacing −0.01em.

## 3. Intro sequence (master spec §2.5)

```
[0 ms]    Paper-coloured screen + static mark (poster frame) — no blank flash
[~100ms]  Video starts (muted, playsinline, preload=auto, poster=first frame)
[≤10 s]   Plays to end. "Skip intro" button visible from 0 ms (bottom-right, focusable first)
[end]     300 ms hold on final frame → 600 ms transition: video scales 0.96 and fades,
          the mark morphs to the nav position (shared-layout animation), page content
          rises 12 px with 40 ms stagger
```
- Plays **once per visit** (`sessionStorage cv.intro.seen=1`): every time someone opens the site in a new tab or window, not when they return to the home page during the same visit (owner decision 2026-12-05; was once per browser). Storage blocked = no intro. Never on internal navigation, deep links, auth pages, or when `?nointro`.
- `prefers-reduced-motion: reduce` → skip video entirely, 200 ms cross-fade from static mark.
- Load error / stalled > 2.5 s before first frame → static mark + continue.
- Save-Data / 2G (`navigator.connection`) → skip video.
- The page behind is server-rendered and present in the DOM (`inert` while overlay is up), so the intro never delays LCP content or crawlers.
- Overlay is `role="dialog" aria-label="ChakraView introduction"`; Esc and Skip both dismiss; focus moves to the page `<h1>` after.
- Video re-encoded for web: 1280×720 H.264 + AV1/WebM variant, target ≤ 1.2 MB, plus 1080p for ≥ 1440 px screens **[needs ffmpeg]**.

## 4. Colour

### 4.1 Brand & neutrals (light / "Paper")
| Token | Hex | Use |
|---|---|---|
| `--paper-50` | `#F6F3EE` | Page background (sampled from logo paper) |
| `--paper-100` | `#EEE9E1` | Sunken areas, input wells |
| `--surface` | `#FFFDF9` | Cards, elevated surfaces |
| `--line` | `#DCD5CA` | Borders, dividers |
| `--line-strong` | `#BFB6A8` | Input borders |
| `--ink-900` | `#1C1917` | Primary text |
| `--ink-700` | `#44403C` | Secondary text |
| `--ink-500` | `#6B645C` | Muted text (≥ 4.5:1 on paper-50) |
| `--brand-600` | `#7A1E1E` | Oxblood: logo, primary buttons, links, focus ring |
| `--brand-700` | `#5E1616` | Hover/pressed |
| `--brand-100` | `#F3E3E0` | Brand tint backgrounds |
| `--indigo-800` | `#1F2A44` | Secondary: night surfaces, headers of evidence blocks |
| `--turmeric-500` | `#C98A1B` | Accent: highlights, learning progress, step dots. **Decorative only** (2.7:1 on paper). Never for text or as the sole indicator of state; use `--ink-700` text alongside |

### 4.2 Night ("Ink on slate")
`--paper-50 → #121418`, `--surface → #1A1D23`, `--line → #2C313A`, `--ink-900 → #ECE7DF`, `--ink-700 → #C2BBB0`, `--ink-500 → #948C80`, `--brand-600 → #DA6E66` (lifted for ≥ 4.5:1 on night surface), `--brand-100 → #3A1C1C`.

### 4.3 Risk scale (separate from brand red: never use brand-600 for risk)
| Class | Light | Night | Icon (Lucide) | Pattern |
|---|---|---|---|---|
| Critical | `#B42318` | `#F97066` | `octagon-alert` | solid band + diagonal hatch |
| High | `#C4320A` | `#FB8A5C` | `triangle-alert` | solid band |
| Medium | `#A15C07` | `#F5B547` | `circle-alert` | dashed band |
| Low | `#4E6B12` | `#A6CC5C` | `info` | dotted band |
| No known threat | `#1D6B5E` | `#5CC8B0` | `shield-check`* | outline band |
| Unable to verify | `#57534E` | `#A8A29E` | `circle-help` | outline, grey |

\* `shield-check` is paired with the text "No known threat detected", never "Safe".
Risk is **always** label + icon + colour. Measured 2026-12-04: all risk colours ≥ 4.69:1 on light paper/surface and ≥ 6.0:1 on night surfaces; muted text 5.3:1 (light) / 5.1:1 (night).

## 5. Typography

| Role | Font | Size / line-height (mobile → desktop) | Weight |
|---|---|---|---|
| Display (hero only) | **Instrument Serif** | 44/48 → 72/76 | 400 |
| H1 page | IBM Plex Sans | 30/36 → 40/48 | 500 |
| H2 section | IBM Plex Sans | 22/28 → 28/36 | 500 |
| H3 | IBM Plex Sans | 18/26 → 20/28 | 500 |
| Body | IBM Plex Sans | 16/26 → 17/28 | 400 |
| Small / support | IBM Plex Sans | 14/22 | 400 |
| Label / eyebrow | IBM Plex Sans | 14/20, sentence case, no tracking | 500 |
| Technical values (domains, hashes, timestamps) | IBM Plex Mono | 14/22 | 400/500 |
| Metric numerals | IBM Plex Sans, `tabular-nums` | 32/36 | 600 |

Rationale: Plex has a matching **Devanagari** family (IBM Plex Sans Devanagari) for Hindi at P1 without changing the system. Instrument Serif gives one human, editorial note in the hero only, never for instructions. Body line length 60–75 ch. Senior mode: base 19 px, line-height 1.7.
Fonts self-hosted via `next/font` (no runtime Google request).

## 6. Spacing, layout, radius, elevation

- Spacing scale (px): 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 112.
- Content max-width: 1200 (app), 720 (reading/report body), 1360 (wide dashboard).
- Grid: 4 cols < 640, 8 cols 640–1023, 12 cols ≥ 1024; gutter 16 / 24 / 32.
- Breakpoints: `sm 640`, `md 768`, `lg 1024`, `xl 1280`, `2xl 1536`.
- Radius: 6 (inputs, buttons), 10 (cards), 16 (sheets/dialogs), full (pills/badges). No "everything rounded 24".
- Elevation: borders first. Shadows only for floating layers: `0 1px 2px rgb(28 25 23/.06), 0 8px 24px rgb(28 25 23/.08)`.
- Texture: a 2–3% paper-grain noise (SVG filter, static) on `--paper-50` only on marketing pages; disabled in night mode and senior mode.
- Nav: 64 px desktop top bar; mobile 56 px top bar + bottom tab bar (5 items) in the app.

## 7. Iconography
**Lucide** only, 1.75 px stroke, 20 px default / 24 px in senior mode. Custom glyphs (spiral progress, dot markers) are drawn to match Lucide stroke weight. Icon-only buttons always have `aria-label` and a tooltip.

## 8. Components (each documents: default, hover, focus-visible, active, disabled, loading, error)

| Component | Notes |
|---|---|
| Button | primary (oxblood fill), secondary (ink outline), ghost, danger (risk-critical colour). Height 40 / 48 (senior 56). Press: scale .98 for 80 ms. Loading keeps width, shows 3-dot pulse. |
| Input / Textarea | 44 px min height; label above, helper below, error replaces helper with icon + text; `aria-describedby` wired. Character count on message textarea. |
| Select / Segmented control | Segmented used for input-type switching in Scam Center. |
| Dropzone | Dashed `--line-strong`, keyboard-activatable, shows accepted types + size limit + provider disclosure line. |
| Dialog / Sheet | Focus-trapped, Esc closes, returns focus. Sheets on mobile. |
| Tabs | Arrow-key navigation (Radix). |
| Tooltip | Delayed 400 ms; never the only place information lives. |
| Badge | Neutral, brand, and the 6 risk variants. |
| **RiskBanner** | Top of every report: icon, class label, one-sentence summary, confidence chip. |
| **SpiralProgress** | 4 concentric rings; each ring draws (stroke-dashoffset) as its stage completes; stage labels listed beside it with status text (screen readers get a live region with the same text). Failed stage = ring drawn dashed grey + label "Unavailable". |
| **EvidenceList** | Rows: source-type tag (Provider / Technical check / Pattern / AI interpretation / You said), finding, detail (mono), timestamp. AI rows always carry "Interpretation, not verified". |
| **ProviderStrip** | One chip per provider with status: Match / No match / Error / Timed out / Not configured. |
| RecommendationPanel | Ordered steps; first step emphasised; links to incident workflows. |
| LimitationsNote | Always present on reports; collapsible on mobile. |
| EmptyState | Illustration = the mark in line form + one sentence + one primary action. |
| ErrorState | What happened, what to try, request id (copyable). |
| Toast | Bottom-centre mobile, bottom-right desktop; polite live region; auto-dismiss 5 s except errors. |
| DataTable | For reports/history; collapses to cards < 768. |
| Stepper | Incident workflows, lessons. |

Built on **Radix UI primitives** (accessibility), styled with Tailwind tokens. No second component framework.

## 9. Motion

Library: **Motion** (`motion/react`). Durations: micro 80–120 ms, small 160–200 ms, medium 240–320 ms, large 480–600 ms (intro/page only). Easing: `cubic-bezier(.2,.7,.2,1)` (out), `(.4,0,.2,1)` (standard).

| Moment | Principle used | Behaviour |
|---|---|---|
| Intro → page | staging, slow-in/out, follow-through | mark travels to nav (shared layout), content settles with 40 ms stagger |
| Scan submit | anticipation | button compresses 80 ms, input locks, SpiralProgress fades in |
| Each stage complete | pause-to-pose, secondary action | ring completes, its dot marker pops (scale 1 → 1.25 → 1) |
| Result reveal | snappy timing, exaggerated feedback (critical only) | RiskBanner slides 16 px + fades 240 ms; critical adds one 2-cycle 4 px shake, never repeating |
| Report sections | arcs (subtle) | evidence rows enter with 30 ms stagger, max 8 animated rows |
| Page transitions | slow-in/out | 160 ms fade + 8 px rise; no exit animation blocking navigation |

Reduced motion: all transforms removed, opacity-only ≤ 120 ms, SpiralProgress becomes stepped (no drawing). Never animate layout-critical text in a way that delays reading. No infinite decorative loops.

## 10. Responsive rules
- Scam Center: desktop = input panel left (5 cols) + live explainer/result right (7 cols); mobile = single column, input-type segmented control becomes horizontally scrollable chips, result replaces input with "Check another" sticky button.
- Reports: desktop 720 px reading column + sticky right rail (provider strip, actions); mobile = rail content moves under RiskBanner as an accordion.
- Dashboard: 12-col bento only where sizes reflect importance; mobile stacks by priority (recommendations → recent scans → learning).
- Touch targets ≥ 44×44 (senior 56). No horizontal page scroll at 360 px.

## 11. Accessibility (WCAG 2.2 AA)
Skip link; landmarks; one `h1` per page; focus ring 2 px `--brand-600` + 2 px offset (visible in both themes); forms with programmatic labels and error summaries; live regions for scan progress and results; dialogs per WAI-ARIA APG; charts have text tables; target size ≥ 24 px (2.2 SC 2.5.8); no drag-only interactions (2.5.7); consistent help location (3.2.6: "Get help" link always in footer + AI assistant entry); accessible authentication (3.3.8: paste allowed, password managers supported).

**Senior mode** (toggle in header + settings, stored locally and on account): 19 px base, larger controls, high-contrast tokens, simplified nav (Check · Get help · Learn), no paper texture, no non-essential motion, plain-language copy variants.

## 12. Page guidance

### Home (public)
1. **Hero** (2026-12-05: an example-result panel was tried here; the owner chose the large logo, so it is back): display line "Your digital world. Your protection." + support copy + **"What would you like to check?"** with four large choices (Link · Message · Screenshot · Ask ChakraView AI). Choosing one expands an inline input in place (not a navigation). Right side (desktop): the mark, static, large, on paper.
2. **How a check works**: a real, interactive walkthrough using a labelled *Demo* sample. User clicks "Run demo" and the actual report components render with fixture data stamped "Demonstration — not a live scan".
3. **Tools by intent**: 6 groups (Links & websites, Messages & scams, Passwords & accounts, Money & payments, Devices, Help & learning), each a row with 3–4 named tools + "All tools".
4. **When it already happened**: incident scenarios entry (high-contrast band in indigo-800).
5. **Scam alerts**: latest verified items with source + date, or honest empty state.
6. **ChakraView AI** intro with 3 suggested questions that open the assistant.
7. **Learn**: 3 starter lessons.
8. **Privacy promise**: what we store / don't store, in plain bullets, link to policy.
9. Footer: about, contact, legal, helpline 1930 + cybercrime.gov.in (with verification date).

### Scam Detection Center
Segmented input: Link · Message · Screenshot · QR · Call. Message sub-context chips (SMS, WhatsApp, Email, Job, Loan, Investment, Lottery, Shopping, Donation, Payment, Other). A persistent side note states what will be sent where ("Your text is checked by our rules and by an AI model (Anthropic). We don't store it unless you save the report.").

### Report
RiskBanner → "What we checked" (SpiralProgress final state as a compact summary) → Key warning signs → Evidence (EvidenceList) → What to do now (RecommendationPanel) → What we couldn't verify (LimitationsNote) → Technical details (collapsed) → Save / Share-as-text / Check another.

### AI Assistant
Single column chat, 720 px; suggested questions as chips; answers render the structured sections with headings; banner: "ChakraView AI is an automated assistant, not a human expert." Never shows a human avatar.

### Dashboard (authenticated, night default)
Welcome + onboarding checklist (for new users) → Recommendations → Recent scans → Learning progress → Incidents (if any) → Quick actions. Empty sections collapse into the onboarding checklist rather than showing zeros.

### Learning Academy
Category grid by level; lesson page with Stepper (Objective → Explain → Example → Takeaway → Check). No certificates.

### Incident Response
Scenario picker (large cards with icons) → urgency-ordered steps: **Do now** (red-orange band), **Within 24 hours**, **Follow up**; evidence checklist with checkboxes; official channels block with "verified on" date.

## 13. Content voice
Plain, calm, direct. Second person. Short sentences. Explain jargon inline on first use ("phishing (a fake message that tries to steal your details)"). Never blame the user. Never guarantee. Use "we found / we couldn't check" honestly.

## 13b. Unslop polish (2026-12-05)
Ran the unslop audit (CC BY 4.0, by Damir Sokolovsky). Light slop, so polish mode: brand, layout and content kept. Rules now in force:
- Weights 400 and 500 only; 600 is reserved for the wordmark. Hierarchy comes from size and colour.
- Labels and eyebrows in sentence case, no wide tracking. No negative tracking below 40 px.
- One accent in the chrome (oxblood). The top bar has one bordered button (Sign in); "Larger text" is a quiet toggle and "Get help now" a normal link.
- No exclamation marks in interface text (fictional example messages may contain them).
- Headings use `text-wrap: balance`. Programmatic focus targets (`tabindex="-1"`) show no ring; real controls always do (focus rule lives in `@layer base` so utilities can override it).

## 14. Anti-generic review checklist (run per page)
☐ Does the page use the spiral/dot motif functionally, not decoratively?  ☐ Any section repeating the previous section's layout?  ☐ Every gradient/shadow justified?  ☐ Any fake number, testimonial or "live" claim?  ☐ Hierarchy readable in a 3-second glance?  ☐ Works at 360 px, in night mode, senior mode, reduced motion?
