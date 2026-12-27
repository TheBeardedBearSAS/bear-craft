# Tooling — Paperclip

> Authoritative reference for Paperclip tooling. See also `docs.paperclip.ing/cli` and `docs.paperclip.ing/deployment`.

## Runtime & Package Manager

| Tool | Version | Why |
|---|---|---|
| Node.js | 24.11+ LTS | Paperclip minimum (`paperclipai` `engines`: `>=24.11.0`) |
| pnpm | 9.15+ | Official workspace manager |
| tsx | latest | Running TS files during dev |
| PostgreSQL | 15+ (or embedded) | Primary store |

**Corepack enables the pinned pnpm version:**

```bash
corepack enable
corepack prepare pnpm@9.15.0 --activate
```

---

## Project Scripts

Inspected from Paperclip repo (adapt if your project differs):

```bash
# Install
pnpm install

# Dev
pnpm dev               # Dev (server + UI)
pnpm dev:server        # Server only
pnpm dev:ui            # UI only

# Build
pnpm build             # Build all workspaces
pnpm typecheck         # Type check

# Test
pnpm test              # Tests (Vitest)
pnpm test:watch
pnpm test:e2e          # Playwright E2E

# Database
pnpm db:generate       # Generate a migration
pnpm db:migrate        # Run migrations
pnpm db:backup         # Back up the database

# Onboarding
pnpm paperclipai onboard   # Same as `npx paperclipai onboard`
```

> The upstream monorepo has no `lint` or `format` script: the `pnpm lint` / `pnpm format` commands in these rules apply only if your project defines them.

---

## Paperclip CLI (`paperclipai`)

From docs: https://docs.paperclip.ing/cli

```bash
# First-time onboarding
npx paperclipai onboard --yes

# Control-plane lifecycle
paperclipai run                    # Onboard + doctor, then run
paperclipai service install        # Background service
paperclipai service start
paperclipai service stop
paperclipai service status
paperclipai service logs --follow

# Adapter registration
paperclipai plugin list
paperclipai plugin install <package>
paperclipai plugin enable <pluginKey>
paperclipai plugin disable <pluginKey>
paperclipai plugin inspect <pluginKey>
paperclipai plugin examples

# Agent / company / approval operations (subcommands per module)
paperclipai agent list -C <companyId>
paperclipai agent get <agentId>
paperclipai company list
paperclipai company get <companyId>
paperclipai company export|import|delete
paperclipai approval list|approve|reject|request-revision|comment
paperclipai activity list -C <companyId>
paperclipai worktree ...
```

> The CLI is a thin client over the control-plane API. Anything it does can also be done via HTTP against the OpenAPI spec.

---

## Editor

- VS Code with these extensions:
  - ESLint (`dbaeumer.vscode-eslint`) — flat-config aware
  - Prettier (`esbenp.prettier-vscode`)
  - Vitest (`vitest.explorer`)
  - Error Lens (`usernamehw.errorlens`)
- Enable "Format on save"
- `.vscode/settings.json` should set `"editor.defaultFormatter": "esbenp.prettier-vscode"` and `"eslint.experimental.useFlatConfig": true`.

---

## Linting & Formatting

**ESLint flat config** (`eslint.config.js`) — minimal template:

```js
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  prettier,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
);
```

**Prettier** (`.prettierrc`):

```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "arrowParens": "always"
}
```

---

## Build & Bundling

| Target | Tool |
|---|---|
| server | `tsc` (emit) or `tsup` (bundle for deploy) |
| web | Vite 8 |
| shared | `tsc` emit (types + compiled JS) |

No webpack, no raw ESBuild configs in userland — Vite covers the UI; `tsc`/`tsup` cover the server.

---

## Git Hooks

Use `simple-git-hooks` or `husky` to enforce:

```
pre-commit:  pnpm lint-staged
commit-msg:  npx --no-install commitlint --edit "$1"
pre-push:    pnpm typecheck && pnpm exec vitest run --changed
```

---

## CI

GitHub Actions minimal matrix:

```yaml
jobs:
  ci:
    strategy:
      matrix:
        node: [24.x]
    steps:
      - uses: actions/checkout@v7
      - uses: pnpm/action-setup@v6
      - uses: actions/setup-node@v7
        with:
          node-version: ${{ matrix.node }}
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm exec vitest run --coverage   # needs @vitest/coverage-v8
      - run: pnpm build
```

---

## Docker

Paperclip ships a Dockerfile (see `docs.paperclip.ing/deployment/docker`). For custom deployments:

- Multi-stage build (builder → runtime).
- Non-root user in runtime image.
- Health check endpoint: `/api/health`.
- Expose only the API port; web is served from the same Node process.
- Mount secrets via env or a secrets volume, never bake them into the image.

---

## Checklist

- [ ] Node 24.11+, pnpm 9.15+, Corepack enabled
- [ ] ESLint flat config + Prettier configured
- [ ] Pre-commit hook runs lint-staged
- [ ] CI runs lint, typecheck, test, build
- [ ] No lockfile churn (`pnpm install --frozen-lockfile` passes)
- [ ] `paperclipai` CLI installed or accessible via `npx`

---

**Last updated:** 2026-04 | **Version:** 1.0.0 | **Author:** The Bearded Bear
