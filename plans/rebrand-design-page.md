---
title: Replace the Chungking specimen on /design with the new brand
status: proposed
created: 2026-12-01
---

## Problem Statement

`/design` (`src/pages/design.astro`) is a specimen of the deprecated Chungking **Design system**
(ADR-0004). It renders three sections from `src/modules/design/` inside a `Post` (`h-entry`) body
with prose styles:

- **Logo** (`logo-specs.astro`, `logo-card.astro`, `logo-card-container.astro`): the old chevron
  mark by Lvyathan, as four PNGs in `public/static/brand/` on light and dark cards. The copy credits
  Lvyathan, gives guidelines for the old mark ("White + blue for dark mode", "use … Inter for the
  wordmark"), and links a Google Drive logo pack.
- **Typography** (`typography-specs.astro`, `typography-specimen.astro`,
  `typography-specimen-container.astro`): Inter and JetBrains Mono specimens on light and dark
  backgrounds. Inter is no longer loaded. The site's sans font is BDO Grotesk (since
  `plans/rebrand-design-tokens.md` Task 2).
- **Colors** (`color-specs.astro`, `color-swatch-grid.tsx`, `color-swatch.tsx`): ten hand-written
  grids of Chungking swatches. The values come from `@resir014/chungking-core` (one of the last
  direct imports of that package), and `darkText` is set by hand. `grey-900` shows `grey[800]` by
  mistake. `ColorSwatch` is a React island (`client:visible`) with a copy-to-clipboard button.

The components themselves use `chungking-*` classes (`bg-chungking-grey-800`,
`text-chungking-white`, `bg-chungking-black`, and others). `plans/rebrand-design-tokens.md` Task 4
(remove Chungking) can't start until this page no longer uses them or `chungking-core`.

The brand is defined in the 2026 branding manual, which is kept outside the repository. It has six
colour scales, BDO Grotesk (Light to Black) and JetBrains Mono (Thin to ExtraBold, with italics),
and the RESI wordmark. `src/styles/theme.css` already holds the colour scales as
`--color-<role>-<shade>` tokens, with each role's brand name in a comment (`/* Primary // Signal
Blue */`).

## Solution

Keep the page's structure (Logo, Typography, Colors, in that order, in the same `Post` body) and
replace its contents with the new brand. The user writes all copy and makes every visual decision.
The agent builds the data and wiring and reskins the components with mappings the user chooses.

1. Derive the palette from `src/styles/theme.css` at build time, so the specimen can't drift from
   the tokens. For each swatch, compute RGB, OKLCH, and WCAG 2.1 contrast against white and against
   Void 950, matching the manual's labels.
2. Replace the Colors section with one grid per role, headed by the role and brand name. Each swatch
   shows the token name, hex, RGB, OKLCH, and contrast.
3. Replace the Typography section with BDO Grotesk and JetBrains Mono specimens.
4. Replace the Logo section with the inline `Logo` and `LogoMark` components.

Dependencies:

- **Task 4 depends on `plans/rebrand-logo.md` Task 1**, which adds `Logo` and `LogoMark`. Tasks 1
  to 3 don't depend on it, so the logo section comes last.
- **`plans/rebrand-design-tokens.md` Task 4 depends on this plan.** When this plan is done,
  `src/modules/design/` has no `chungking-*` classes and doesn't import `chungking-core`.
- The `prose-chungking` class on the page stays. Renaming it belongs to the checklist item that
  loads `@tailwindcss/typography` with `@plugin`.

## Tasks

### 1. Derive the brand palette from `theme.css`

Add `src/modules/design/utils/brand-palette.ts`. It runs only at build time (imported from `.astro`
frontmatter) and exports `getBrandPalette()`, which returns one entry per role, in `theme.css` order:

```ts
export interface BrandSwatch {
  /** Tailwind colour name, e.g. `primary-400`. */
  token: string;
  shade: number;
  /** Uppercase `#RRGGBB`, as the manual prints it. */
  hex: string;
  rgb: [number, number, number];
  /** OKLCH, rounded as the manual prints it: L and C to two decimals, H to whole degrees. */
  oklch: [number, number, number];
  contrast: {
    white: BrandContrast;
    /** Against Void 950 (`neutral-950`), which the manual uses as its "K" (black). */
    black: BrandContrast;
  };
}

export interface BrandContrast {
  /** WCAG 2.1 contrast ratio, unrounded. */
  ratio: number;
  label: 'AAA' | 'AA' | 'UI' | 'FAIL';
}

export interface BrandScale {
  /** Role name, e.g. `primary`. */
  role: string;
  /** Brand name from the `theme.css` comment, e.g. `Signal Blue`. */
  brandName: string;
  swatches: BrandSwatch[];
}
```

- Read the file with `import themeCss from '~/styles/theme.css?raw';`. Parse the `/* <Role> //
<Brand name> */` comments and the `--color-<role>-<shade>: #rrggbb;` declarations that follow
  each one. Throw a descriptive error if a scale has no comment or a value isn't a six-digit hex, so
  a malformed `theme.css` fails the build instead of rendering an incomplete page.
- Compute the values with small pure functions in `src/modules/design/utils/color-math.ts`:
  - sRGB → linear → OKLCH (Björn Ottosson's matrices);
  - WCAG 2.1 relative luminance and contrast ratio;
  - the label from the unrounded ratio: `AAA` ≥ 7, `AA` ≥ 4.5, `UI` ≥ 3, otherwise `FAIL`.
- Measure the "black" contrast against the parsed `neutral-950`, not a hard-coded `#000000` (see
  Decision Document).

Nothing renders the palette yet, so the page doesn't change. Check the output against the manual
before going on (see Verification).

### 2. Replace the Colors section

**Prerequisites (user):**

- The section's copy, if any, such as an introduction or the manual's note that the palette is "to
  be used with discretion, this is not a strict palette". The agent places copy verbatim.
- The heading format for each scale (for example "Primary // Signal Blue").
- The colour mapping for the swatch's own `chungking-*` classes (`bg-chungking-grey-800`,
  `text-chungking-white`, `text-chungking-grey-300`, `text-chungking-black`,
  `border-chungking-black/20`, `border-chungking-white/20`). The reskin in
  `plans/rebrand-design-tokens.md` Task 3 is the precedent: grey to the same `neutral` shade, white
  to `white`.
- How the extra values (RGB, OKLCH, and the two contrast results) are laid out in the swatch.

Then:

- Rewrite `color-specs.astro`: call `getBrandPalette()` and render one `<h3>` and one
  `ColorSwatchGrid` per scale. Remove the `@resir014/chungking-core` import.
- Extend `ColorSwatchProps` with `rgb`, `oklch`, and `contrast`, passed through from the palette.
  Replace the hand-set `darkText` with a value derived from the contrast: dark text when the
  contrast against Void 950 is higher than against white. Copy-to-clipboard keeps copying the hex.
- Apply the user's class mapping and layout. Don't add Tailwind `h-*` keyword utilities
  (`h-full`, `h-screen`, `h-auto`) inside the page: it is an Entry, and parsers read them as
  microformats roots (ADR-0003). The existing `h-[36px]` doesn't match the microformats pattern and
  can stay.
- Keep `ColorSwatchGrid` as the island that renders the spaced container (see "Pages, layouts, UI"
  in `CLAUDE.md`).

**Stop for user review** in `pnpm dev` before going on.

### 3. Replace the Typography section

**Prerequisites (user):**

- The copy for each typeface: its description, and the download or source link. The manual's font
  page has descriptions the user may choose to reuse. BDO Grotesk's official repository is
  https://github.com/LCTipografi/BDO-Grotesk, and JetBrains Mono's page is
  https://www.jetbrains.com/lp/mono/.
- The specimen text and weights. Today's specimen is one `font-semibold` Lorem Ipsum paragraph per
  background. Options include keeping that, or showing BDO Grotesk's weight range (300 to 900, all
  in the variable font) and JetBrains Mono's loaded weights.
- The colour mapping for the specimen's light and dark backgrounds (`bg-chungking-white
text-chungking-black` and `bg-chungking-black text-chungking-white`).

Then:

- Rewrite `typography-specs.astro` with a BDO Grotesk section and a JetBrains Mono section, using
  the user's copy verbatim.
- Reskin `typography-specimen.astro` with the user's mapping. Keep its `mode` and `family` props.
  If the user wants a weight range, add a `weight` prop that maps to the Tailwind `font-*` weight
  utilities through a lookup, so every class appears literally in the source (Tailwind's source
  detection needs that).
- Only show JetBrains Mono weights that `src/fonts/jetbrains-mono.css` loads: 400, 500, 700, and
  900 (the ExtraBold file is declared as 900), each with an italic. Adding weights is out of scope.
- BDO Grotesk has no italic. Don't put italic text in a BDO Grotesk specimen, because it would show
  a slanted version the browser synthesises.

**Stop for user review** in `pnpm dev`.

### 4. Replace the Logo section

**Depends on `plans/rebrand-logo.md` Task 1.** Don't start until `Logo` and `LogoMark` exist in
`src/components/ui/logo.tsx`.

**Prerequisites (user):**

- The copy: credits, guidelines, and the logo pack link (or no link). The manual's logo page lists
  the rules: 1X clear space where X is one letter's width; don't contort, stretch, or change the
  proportions; leave breathing room from borders; no gradients (flat colour only); no drop shadows.
- The logo colour on each card, the card backgrounds (today `bg-chungking-white` and
  `bg-chungking-black`), and the logo's rendered size.
- What happens to `public/static/brand/*.png`: keep, replace with exports of the new mark, or
  delete (see Decision Document).

Then:

- Rewrite `logo-specs.astro` with a wordmark row (`Logo`) and a mark row (`LogoMark`), each on the
  light and dark cards, using the user's copy verbatim.
- Render the logos from `.astro` without hydration and with `aria-hidden="true"`. The section's
  text describes them. Set one dimension (`h-… w-auto`) and the colour with a text utility, as the
  rebrand-logo plan specifies.
- Reskin `logo-card.astro` with the user's mapping. Make sure the card's padding gives at least the
  1X clear space: ⅚ of the wordmark's rendered height on each side (see the JSDoc on `Logo`).
- Handle `public/static/brand/*.png` as the user decided.

**Stop for user review** in `pnpm dev`.

### 5. Update the docs

- `CLAUDE.md`: tick "Replace the Chungking specimen on the `/design` page" in "Rebrand progress".
- `plans/rebrand-design-tokens.md`: mark the `/design` specimen replacement as done in Task 4's
  dependencies. Its Decision Document notes that "The `/design` page still mentions Inter in its
  copy". That is resolved once this plan lands.

## Decision Document

**Same structure, new brand.** The user chose to keep the page's three sections and their card
layouts and to replace the contents, rather than design a new page. A full page redesign was
rejected for now. The user can still restyle the page later, and that design work is theirs.

**The palette is parsed from `theme.css`.** Importing `~/styles/theme.css?raw` at build time keeps
`theme.css` as the single source of truth, so the specimen can't drift from the tokens. Also, the
manual's two hex errata (Signal Blue 300 and 950) appear on the page in their corrected form,
because `theme.css` holds the corrections. A TypeScript data module that copies the values was
rejected: it would be a second place to update. Reading CSS custom properties at runtime with
`getComputedStyle` was rejected because the swatches would need JavaScript before they could show
their values.

**Values are computed, not copied from the manual.** RGB, OKLCH, and contrast are derived from the
hex. Checked on 2026-12-01: computed OKLCH matches the manual for all 66 swatches (within its
two-decimal rounding), and computed contrast matches 65 of 66. The exception is error-50 against
black, which computes to 17.4. The manual prints 17.6, a misprint that doesn't change the `AAA`
label. Copying the manual's values would also copy its errata, such as Arc Cyan 300's RGB `88 266
255` and Signal Red 400's RGB (copied from Signal Green 400). CMYK was not requested and is not
shown.

**"Black" means Void 950.** The manual's "K" contrast is measured against `#0C0D0F`
(`neutral-950`), not `#000000`. Against pure black, none of the 66 values match; against Void 950,
65 match. That is also the site's background colour. The parser reads the value from `theme.css`
instead of hard-coding it.

**Contrast labels follow the manual.** `AAA` at 7:1 or more, `AA` at 4.5:1 or more, `UI` at 3:1
or more (large text and UI components), and `FAIL` below that. They are compared with the
unrounded ratio, which is why success-600 against black (4.46, printed as 4.5) is `UI`.

**`darkText` is derived from contrast.** The swatch text colour follows from which of the two
contrast ratios is higher. The old hand-set flags are dropped. This is a legibility rule, not a
style choice, and it removes 66 values someone would otherwise have to maintain.

**No colour library.** The conversions are a few dozen lines of well-known formulas. Adding
`culori` or `colorjs.io` for one build-time page was rejected.

**The logo section waits for the logo plan.** Rendering the inline `Logo` and `LogoMark` keeps one
source for the mark, and `currentColor` lets the cards set its colour. Copying PNG or SVG exports
into `public/static/brand/` was rejected because it would duplicate the mark with fixed colours.

**`public/static/brand/*.png` are the user's call.** Only `/design` uses them, but other sites might
link to them, as with `public/resir014-logo-light.svg` in the logo plan. Don't delete them without
the user's decision.

**All copy is the user's.** The page's prose (credits, guidelines, typeface descriptions, link
text) is page content (see "Project philosophy" in `CLAUDE.md`). The agent only places text the user
supplies, word for word. The manual's own wording may be reused only if the user says so.

## Verification

- **Every task:** `pnpm validate` passes. Run `pnpm lint` yourself.
- **Task 1:** a throwaway script (not committed) prints `getBrandPalette()` and compares it with
  the manual:

  - all 66 hex values match `theme.css`;
  - OKLCH matches the manual within ±0.01 for L and C and ±1° for H (hue doesn't matter when C is
    below 0.02);
  - every contrast label matches the manual, and every ratio rounded to one decimal matches it,
    except error-50 against black (17.4 against the printed 17.6).

  `pnpm build` output must not change.

- **Tasks 2 to 4:** `pnpm build`. Check:

  - `grep -rn chungking src/modules/design` finds nothing;
  - the built `dist/design.html` contains no `chungking-` class;
  - the swatches' copy buttons work in `pnpm dev`.

  Run a microformats2 parser over `dist/design.html` before and after. The `h-entry` and its
  `name`, `url`, and `published` properties must not change, and no new `h-*` root may appear inside
  it. `e-content` is expected to change.

- **Visual:** the user reviews `/design` in `pnpm dev` after Tasks 2, 3, and 4.

## Out of Scope

- Redesigning the page's layout beyond the reskin. That is the user's design work, and can come
  later.
- Showing CMYK values.
- Adding JetBrains Mono weights or a BDO Grotesk italic.
- Showing the rest of the **Design system** (`Avatar`, `Badge`, `Divider`, `MessageBox`) on the
  page.
- Renaming `prose-chungking` or deleting `tailwind.config.js` (the `@plugin` checklist item).
- Placing the logo anywhere other than `/design`, and generating the site icons
  (`plans/rebrand-logo.md`).
- Committing the branding manual or its exports to the repository.

## Further Notes

- The branding manual is a 5-page, 85 MB PDF kept outside the repository. Ask the user for its
  location if it is needed. It is too large for the Read tool. Extract its text with PyMuPDF (for
  example `uvx --from pymupdf python`) and render pages at low DPI to look at them.
- The manual's font page describes BDO Grotesk as a "contemporary neo-grotesque" from an Indonesian
  foundry, and JetBrains Mono as built for developers. Its taglines ("A sense of calm within the
  storm.", "Free, Legible and Interchangeable.") are the user's to use or not.
