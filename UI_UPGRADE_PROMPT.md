# ChakraView — UI Upgrade Prompt (V1.1)

Use this as the brief for the next round of UI work. The source snippets the owner collected
(React Bits, Motion-Primitives, Watermelon UI, bklit charts, Uilora) are **references for look
and behaviour**, not code to paste as-is. Rebuild each one inside ChakraView's own stack and rules.

---

## 0. Ground rules (apply to every item)

1. **No blue anywhere**, in either theme. Every snippet that uses blue (`blue-600`, `#1e3fd8`,
   `#38bdf8`, `#5227FF`, `#3b82f6`, `#0ea5e9`…) is re-coloured to ChakraView tokens: neutral
   greys, near-black/off-white, oxblood brand (`--logo-fill`), teal secondary, and the reserved
   risk colours (red / amber / green) only for risk meaning.
2. **Both themes**: every new piece works in Light and Dark, using `web/src/styles/tokens.css`.
   No raw hex in components.
3. **All 7 languages** (en, hi, mr, bn, ta, te, gu): every new string goes into the dictionaries
   or a `Record<Lang, …>` content file. Same layout in every language; long words wrap, never
   clip or overflow.
4. **Real data only.** No placeholder people, photos, metrics or "deployment #842" text. Stats,
   alerts and notifications come from the user's own records or official sources. Demo content
   only where clearly labelled "Demonstration".
5. **One animation library**: `motion` (already installed). Snippets written for
   `framer-motion` are ported to `motion/react`. `gsap` and `three`/WebGL are new dependencies:
   add only where an item below needs them, check licence and size, and record it in MEMORY.md.
6. **Reduced motion**: every animation stops or becomes a simple fade when the user prefers
   reduced motion. No endless decorative loops on content pages.
7. **Accessibility**: keyboard path, visible focus, labels, axe-clean. Animated text keeps a
   real, readable text alternative for screen readers.
8. **Keep what works**: free checks without sign-in, the intro video (2x, no Skip), per-language
   fonts, the existing tools and tests. Nothing removed unless listed here.

---

## 1. New screen: "Get started" (between the intro video and the landing page)

- Order: **logo intro video → Get started screen → landing page**.
- Look: dark, full-screen, inspired by the "Marble / LITHOS" hero: thin grid lines that draw in,
  a large title revealed letter by letter, small detail text fading up at the bottom.
- Background: **GradientASCII** (React Bits, shape `horizon`) re-coloured to ChakraView tokens
  (no blue: use graphite → off-white → a hint of oxblood).
- One clear button: **Get started** → opens the landing page. Also reachable by keyboard; Enter
  works.
- Shown once per visit (same rule as the intro). Reduced motion: static background, no letter
  animation.
- Title and button text in all 7 languages.

## 2. Landing page

- **Headline**: animate the main heading with **TechText** (React Bits, `reveal="letter"`). **Owner chose TechText (2026-12-06).**
  Keep the real `<h1>` text for screen readers
  and search engines. Recolour the highlight away from orange/blue to oxblood or off-white.
- **Background**: **LetterGlitch** (React Bits) behind the hero only, low intensity, re-coloured
  (no green/blue: use greys + a little oxblood). Must not reduce text contrast below 4.5:1.
- **Text loop**: a **TextLoop** ribbon (React Bits) with real ChakraView messages, e.g.
  "Check before you click ✦ Never share an OTP ✦ Call 1930 if money is lost". Ribbon colour
  oxblood, text off-white. Pauses on hover; stops with reduced motion.
- **Feature cards**: hover highlight that slides between cards (Motion-Primitives
  **AnimatedBackground**), and a subtle **Tilt** on the check cards. Cards appear with an
  **InView** fade/blur as you scroll (once only).
- **FAQ**: use the Motion-Primitives **Accordion** style (chevron rotates, smooth open/close)
  for the existing compact FAQ. Keep the 7 topics and current answers.

## 3. Navigation: Home + Dashboard, with a sidebar

- The public sidebar shows only two top items: **Home** (the landing page) and **Dashboard**.
- Clicking **Dashboard** expands the sidebar to reveal the features: Check something, Tools,
  Learn, Safety guides, Scam alerts, Get help now, History, Stats, Settings (account items
  appear only when signed in).
- Smooth expand/collapse (motion), remembers its state, works with keyboard, same in all
  languages. Phones: the same structure inside the slide-in menu.
- **Search**: replace the top search with the expanding toolbar pattern (search icon → widens
  into a search box; Back arrow closes; click outside closes).

## 4. Logo → 3D robot mascot

- **Owner decision needed first** (brand rule): replace the oxblood snake logo in the header/
  sidebar with a **3D robot** that turns its head toward the mouse cursor.
- Reference (owner photo, 2026-12-06): a friendly six-legged toy robot: rounded capsule head with a
  black screen face showing two ring eyes and a smile, round ear discs, short arms, a glowing chest
  panel, six chunky legs. Build an **original** ChakraView robot in that spirit (not a copy of the
  toy product), modelled in code from simple 3D shapes, in ChakraView colours: **oxblood** (owner choice)
  body, off-white eyes and smile on the black screen, teal chest light, **no blue glow**.
  The head and eyes turn toward the cursor. Render with three.js / react-three-fiber,
  lazy-loaded so pages stay fast; static image fallback on phones without WebGL and with
  reduced motion.
- Keep the snake for the intro video and favicon unless the owner says otherwise.

## 5. Alerts as pop-ups (toasts) + notifications

- Add a toast system styled like **ToastGlass** (glass panel, slides in bottom-right, auto-hides
  after 4 s, can be dismissed, announced to screen readers via `role="status"`).
- Variants map to ChakraView meaning only: success (teal), warning (amber), danger (red),
  neutral (grey). **No blue "info".**
- Use it for real events: report saved, password changed, name saved, copy done, a new official
  scam alert published since the last visit, high-risk check result.
- Inline alerts use the **Alert** style (left border, tinted background, icon + title).
- Upgrade the notifications bell to the **Popover11** layout: header with "Alerts" and an
  "N new" pill, "Mark all as read", per-item icon, category and "x min ago", and a
  "View all alerts" button that opens the full alerts page. Items stay real (risky results,
  account security events, new official alerts).

## 6. "Get help" page: questions only, answer pops up

- Replace the big cards with a compact list of **questions only** (no shortened text).
- Clicking a question opens the full answer in a pop-up (Motion-Primitives
  **MorphingDialog** / **MorphingPopover**: the card grows into the dialog). Close with ×, Esc
  or clicking outside; focus returns to the question.
- Emergency items (Call 1930, cybercrime.gov.in) stay visible at the top, not hidden in pop-ups.

## 7. Profile with avatar

- Profile page with **Avatar** (image with initials fallback, like Avatar4).
- Avatar choice (owner, 2026-12-06): **built-in illustrated avatars only**, no photo upload. Initials
  until the user picks one; the chosen avatar id is saved with the profile.
- Shows display name, email, member since, verification status, and links to Settings.

## 8. Stats page (new)

- New page **Stats** in the dashboard section. **Only the user's own real numbers**:
  - checks over time (existing 30-day chart),
  - results by risk level, checks by type,
  - learning progress and safety-checkup score,
  - a **radar chart** of safety habits from the checkup categories (bklit **RadarChart** style),
  - **Legend** components with marker, label, value.
- Empty states for new accounts ("Your stats will appear after your first check"). No invented
  traffic sources or player data.
- Colours from the validated chart palette (no blue); every chart has a table view.

## 9. Buttons and small UI

- Button styles from the snippets, re-coloured: tinted outline buttons (Copy, Delete in red,
  Cancel/Confirm pair), copy-link field with icon button, Inbox button with a count badge.
- **Social sign-in buttons (Google, X, Facebook, GitHub) are NOT added** unless the owner
  approves new sign-in providers (AGENTS.md §14).

## 10. Loading states

- Replace the current skeletons with the **Classic** shimmer skeletons (block, text, avatar,
  card, list item, button, input, overlay with spinner), in both themes. Shimmer stops with
  reduced motion.

## 11. 404 and error pages

- Custom **404** page (Canyon404 style) and a **500** page, translated, with a way back Home
  and to Get help.

---

## 12. Done means

- Works in Light and Dark, all 7 languages, desktop and phone, with no sideways scrolling.
- No blue in either theme; the snake/robot decision is recorded.
- Type check, lint, build, API tests and the full browser suite pass; new journeys have tests
  (Get started screen, sidebar expand, help pop-ups, toasts, stats page, profile avatar).
- MEMORY.md records new dependencies (gsap, three) and decisions; TASKS.md updated.

## 13. Needs the owner before building

1. Robot: reference received, body colour oxblood (owner, 2026-12-06). It replaces the snake in the sidebar; the snake stays in the intro video and favicon.
2. Avatars: built-in only (decided).
3. ~~Headline effect~~ decided: TechText.
