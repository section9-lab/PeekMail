# AGENTS.md — PeekMail

PeekMail is a Chrome extension (Manifest V3) built with **Svelte 5** and **TypeScript** that provides AI-powered email summarization for Gmail, QQ Mail, and 163 Mail.

## Commands

| Task | Command |
|---|---|
| Install deps | `npm i` |
| Dev server (HMR) | `npm run dev` |
| Production build | `npm run build` |
| Type check | `npm run check` |

- **No test runner is configured.** The CI workflow (`.github/workflows/test.yml`) runs `npm run check` (type checking) and `npm run build` only.
- **No linter/formatter is configured.** There is no ESLint, Prettier, or Biome.
- Output goes to `/dist`.

## TypeScript Configuration

- Root `tsconfig.json` uses **project references** splitting into:
  - `tsconfig.app.json` — app source (`src/**/*.ts`, `src/**/*.js`, `src/**/*.svelte`). Extends `@tsconfig/svelte`. Has `allowJs: true`, `checkJs: true`.
  - `tsconfig.node.json` — build config (`vite.config.ts`, `src/manifest.config.ts`). Has `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`.
- Run type checks for both: `npm run check` (runs `svelte-check` + `tsc`).

## Code Style & Conventions

### Imports
- Use **ESM** imports only (`"type": "module"` in package.json).
- Import order: external packages first, then local `./` or `../` imports.
- Import from `svelte/store` for stores; use `chrome.*` APIs directly (typed via `@types/chrome`).

### Formatting
- No Prettier config exists. Follow existing code: **4-space indentation**, double quotes for strings, semicolons at end of statements.
- Svelte components use 4-space indentation in `<script>` blocks.

### Types
- Use TypeScript for all new code. `allowJs` and `checkJs` are enabled for interop.
- Use `@types/chrome` for Chrome Extension API types — do not cast to `any` when typed alternatives exist.
- Prefer explicit return types on exported functions.

### Naming Conventions
- **Files:** `camelCase.ts` for modules, `PascalCase.svelte` for Svelte components.
- **Functions/variables:** `camelCase` (e.g., `fetchWithRetry`, `waitForPageLoad`, `createAImail`).
- **Constants:** `UPPER_SNAKE_CASE` for true constants.
- **Config files:** `kebab-case` or descriptive names (e.g., `manifest.config.ts`, `vite.config.ts`).

### Svelte 5 Patterns
- Use **runes API**: `$props()` for component props, `$state()` for reactive state.
- Do not use the legacy `export let` syntax for props.
- Store pattern: custom `persistentStore()` in `src/storage.ts` wraps Svelte `writable` with `chrome.storage.sync` persistence.

### Error Handling
- Use `try/catch` around async API calls (AI service, `chrome.storage`).
- `fetchWithRetry` in `src/content/utils.ts` wraps fetch with retry logic — prefer it for network calls.
- Log errors with `console.error` for debugging; show user-friendly messages in the UI.

### Chrome Extension Structure
- `src/background/` — service worker (Manifest V3 background script)
- `src/content/` — content scripts (DOM manipulation, Gmail integration)
- `src/components/` — shared Svelte components
- `src/popup/`, `src/options/`, `src/sidepanel/` — extension entry points
- Manifest defined in `src/manifest.config.ts`, consumed by `@crxjs/vite-plugin`

### DOM Access
- Heavy use of `document.evaluate()` with XPath for Gmail DOM querying.
- Use `waitForPageLoad` utility before accessing Gmail DOM elements.
- Gmail selectors are fragile — keep XPath strings centralized where possible.

### Git / CI
- Node 20 in CI. Runs `npm ci`, `npm run check`, `npm run build` on push/PR to `main`.
- Lock files are gitignored (`package-lock.json`, etc.).
