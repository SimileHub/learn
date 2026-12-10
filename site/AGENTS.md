# BoardUI design rules

<!-- boardui:rules:start -->
This project uses BoardUI (React + Tailwind CSS v4, source-owned components under `src/components/`).

- Components first: prefer an installed BoardUI component over a hand-built lookalike; add missing ones with `npx boardui@latest add <name>`.
- Import through the `@/` alias, e.g. `import { Button } from "@/components/base/buttons/button"`.
- Color: semantic tokens only (`text-text-primary`, `bg-background-primary-default`, `border-separator-border`, `accent-*`, `chart-*`). Never raw palette classes or hex literals. Dark mode flips tokens via the `.dark` class on `<html>`.
- Typography: composite utilities only (`text-title-1-medium`, `text-headline-medium`, `text-body-medium`, `text-caption-1-semibold`, ...). Never rebuild type by stacking `text-sm font-medium leading-5`.
- Spacing and shape: stay on Tailwind's spacing scale; prefer flex/grid `gap`. Cards and panels `rounded-3xl` with `border-border-button-default`; inputs and menu rows `rounded-md` to `rounded-xl`; pills `rounded-full`.
- Mechanics: wrap the app in `DirectionProvider` with an explicit locale; use logical styles (`ms`/`me`, `ps`/`pe`, `text-start`); soften the top edge of internal scroll regions with `ScrollFade`; merge classes with `cx()`; icons come from `@remixicon/react` as component references; focus states `outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring`.
<!-- boardui:rules:end -->

## Learn site

- Content lives in `src/data/content.json`, generated from the Typst booklets in the parent folder by `npm run content` (`scripts/build-content.mjs`). Edit the booklets or the script, never the JSON by hand.
- `src/data/ai-kit.js` holds the hand-written AI collaboration tips and self-check quizzes.
- All learner state (check-ins, reading progress, flashcards, settings) is kept in localStorage through `src/lib/store.js`.
- Each booklet ends with a `术语表` appendix; the script turns it into `stack.glossary`, `src/lib/glossary.js` matches those terms in prose, and `TermContext.jsx` + `TermPanel.jsx` explain the hovered one (right rail on `xl`, bottom sheet below).
- Booklet level-1 titles are mapped to chapter ids by the script: `零基础预备` → `basics`, `术语表` → `glossary` (`chapter.kind === 'glossary'`). Renaming an existing chapter title changes its id and loses reading progress.
