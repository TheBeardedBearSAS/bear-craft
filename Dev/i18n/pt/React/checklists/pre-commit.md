# Checklist pre-commit - React

## Validação rápida antes de cada commit

### Qualidade do código

- [ ] O código está formatado (`npm run format` ou `pnpm format`)
- [ ] Não há erros de linting (`npm run lint`)
- [ ] O TypeScript compila sem erros (`npm run type-check`)
- [ ] Não há imports nem variáveis sem uso
- [ ] Não há instruções `console.log` ou `debugger`

### Testes

- [ ] Todos os testes passam (`npm test`)
- [ ] Novos testes adicionados para as novas funcionalidades
- [ ] Os testes modificados refletem as alterações
- [ ] A cobertura de testes foi mantida ou melhorada

### Build

- [ ] A aplicação é compilada com sucesso (`npm run build`)
- [ ] Não há avisos no build
- [ ] O tamanho do bundle é aceitável

### Segurança

- [ ] Não há segredos nem chaves de API no código
- [ ] Não há dados sensíveis nos comentários
- [ ] As entradas do usuário são validadas

### Documentação

- [ ] Os comentários do código são claros e úteis
- [ ] As props estão documentadas (JSDoc/TSDoc)
- [ ] README atualizado se necessário
- [ ] CHANGELOG atualizado se aplicável

### Git

- [ ] A mensagem de commit é clara e segue as convenções
- [ ] A branch está atualizada com main/develop
- [ ] Nenhum arquivo desnecessário no commit
- [ ] O .gitignore é respeitado

## Validação automatizada (Husky + Lint-staged)

### Exemplo de configuração

```json
// .husky/pre-commit : npx lint-staged
// package.json
{
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write",
      "vitest related --run"
    ],
    "*.{json,md}": [
      "prettier --write"
    ]
  }
}
```

## Comandos rápidos

```bash
# Validação completa
npm run quality    # lint + verificação de tipos + testes

# Correção rápida
npm run lint:fix   # Corrigir automaticamente os erros de lint
npm run format     # Formatar todos os arquivos

# Verificar o build
npm run build      # Build de produção
```

## Problemas comuns

### Formatação

```bash
# Formatar todos os arquivos
npm run format

# Verificar a formatação sem modificar
npm run format:check
```

### Linting

```bash
# Corrigir erros automaticamente
npm run lint:fix

# Verificar um arquivo específico
eslint src/components/MyComponent.tsx
```

### TypeScript

```bash
# Verificar os tipos
npm run type-check

# Modo de observação
tsc --noEmit --watch
```

### Testes

```bash
# Executar todos os testes
npm test

# Executar um teste específico
npm test -- Button.test.tsx

# Atualizar os snapshots
npm test -- -u
```

## Antes do push

- [ ] Todos os commits seguem as convenções
- [ ] A branch foi rebaseada em main/develop
- [ ] Os conflitos estão resolvidos
- [ ] O pipeline de CI/CD vai passar

## Notas

- Configure hooks pre-commit com Husky para validação automática
- Use lint-staged para verificar apenas os arquivos modificados
- Mantenha os commits pequenos e focados
- Escreva mensagens de commit claras
