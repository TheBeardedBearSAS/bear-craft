# Tooling — Paperclip

> Referencia autoritativa para ferramentas Paperclip. Veja também `docs.paperclip.ing/cli` e `docs.paperclip.ing/deployment`.

## Runtime & Package Manager

| Tool | Version | Why |
|---|---|---|
| Node.js | 24.11+ LTS | Mínimo do Paperclip (`paperclipai` `engines`: `>=24.11.0`) |
| pnpm | 9.15+ | Gerenciador oficial de workspaces |
| tsx | latest | Executar arquivos TS durante dev |
| PostgreSQL | 15+ (or embedded) | Store primário |

**Corepack habilita a versão fixa do pnpm:**

```bash
corepack enable
corepack prepare pnpm@9.15.0 --activate
```

---

## Project Scripts

Inspecionados do repositório Paperclip (adapte se seu projeto for diferente):

```bash
# Instalação
pnpm install

# Dev
pnpm dev               # Dev (server + UI)
pnpm dev:server        # Apenas servidor
pnpm dev:ui            # Apenas UI

# Build
pnpm build             # Build de todos os workspaces
pnpm typecheck         # Verificação de tipos

# Testes
pnpm test              # Testes (Vitest)
pnpm test:watch
pnpm test:e2e          # E2E com Playwright

# Banco de dados
pnpm db:generate       # Gerar uma migration
pnpm db:migrate        # Executar migrations
pnpm db:backup         # Backup do banco

# Onboarding
pnpm paperclipai onboard   # Equivalente a `npx paperclipai onboard`
```

> O monorepo upstream não tem script `lint` nem `format`: os comandos `pnpm lint` / `pnpm format` destas regras só valem se o seu projeto os definir.

---

## Paperclip CLI (`paperclipai`)

Da documentação: https://docs.paperclip.ing/cli

```bash
# First-time onboarding
npx paperclipai onboard --yes

# Control-plane lifecycle
paperclipai run                    # Onboarding + doctor e inicialização
paperclipai service install        # Serviço em segundo plano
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

# Agent / company / approval operations (subcomandos por modulo)
paperclipai agent list -C <companyId>
paperclipai agent get <agentId>
paperclipai company list
paperclipai company get <companyId>
paperclipai company export|import|delete
paperclipai approval list|approve|reject|request-revision|comment
paperclipai activity list -C <companyId>
paperclipai worktree ...
```

> A CLI e um cliente leve sobre a API control-plane. Qualquer coisa que ela faz pode também ser feita via HTTP contra a spec OpenAPI.

---

## Editor

- VS Code com estas extensões:
  - ESLint (`dbaeumer.vscode-eslint`) — flat-config aware
  - Prettier (`esbenp.prettier-vscode`)
  - Vitest (`vitest.explorer`)
  - Error Lens (`usernamehw.errorlens`)
- Habilitar "Format on save"
- `.vscode/settings.json` deve definir `"editor.defaultFormatter": "esbenp.prettier-vscode"` e `"eslint.experimental.useFlatConfig": true`.

---

## Linting & Formatting

**ESLint flat config** (`eslint.config.js`) — template mínimo:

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
| server | `tsc` (emit) ou `tsup` (bundle para deploy) |
| web | Vite 8 |
| shared | `tsc` emit (tipos + JS compilado) |

Sem webpack, sem configs raw ESBuild em userland — Vite cobre a UI; `tsc`/`tsup` cobre o server.

---

## Git Hooks

Use `simple-git-hooks` ou `husky` para forcar:

```
pre-commit:  pnpm lint-staged
commit-msg:  npx --no-install commitlint --edit "$1"
pre-push:    pnpm typecheck && pnpm exec vitest run --changed
```

---

## CI

GitHub Actions matriz minima:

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

Paperclip vem com um Dockerfile (veja `docs.paperclip.ing/deployment/docker`). Para deploys customizados:

- Build multi-stage (builder → runtime).
- Usuário nao-root na imagem runtime.
- Endpoint health check: `/api/health`.
- Expor apenas a porta API; web e servido do mesmo processo Node.
- Montar secrets via env ou volume de secrets, nunca incluir na imagem.

---

## Checklist

- [ ] Node 24.11+, pnpm 9.15+, Corepack habilitado
- [ ] ESLint flat config + Prettier configurados
- [ ] Hook pre-commit executa lint-staged
- [ ] CI executa lint, typecheck, test, build
- [ ] Sem churn de lockfile (`pnpm install --frozen-lockfile` passa)
- [ ] CLI `paperclipai` instalado ou acessível via `npx`

---

**Ultima atualização:** 2026-04 | **Versão:** 1.0.0 | **Autor:** The Bearded Bear
