# Checklist de auditoria de segurança

Auditoria de segurança completa para aplicações React Native.

---

## 1. Armazenamento de dados sensíveis

### SecureStore / Keychain

- [ ] Tokens armazenados no SecureStore (iOS Keychain / Android Keystore)
- [ ] Refresh tokens protegidos
- [ ] Chaves de API não expostas
- [ ] Credenciais nunca em texto puro
- [ ] Chaves biométricas protegidas

### Código

- [ ] Nenhum segredo fixo no código
- [ ] Nenhum token no código-fonte
- [ ] Nenhuma credencial nos logs
- [ ] `.env` no `.gitignore`
- [ ] Segredos no EAS Secrets (produção)

### Armazenamento

- [ ] Criptografia do MMKV ativada (dados sensíveis)
- [ ] Nenhum dado pessoal no AsyncStorage
- [ ] Armazenamento limpo no logout
- [ ] Backup criptografado (iOS/Android)

---

## 2. Segurança da API

### Autenticação

- [ ] Tokens JWT com expiração curta
- [ ] Mecanismo de refresh token
- [ ] Rotação de tokens implementada
- [ ] Renovação automática do token
- [ ] O logout apaga todos os tokens

### HTTPS

- [ ] Todas as chamadas de API em HTTPS
- [ ] Sem HTTP em produção
- [ ] Certificate pinning (se crítico)
- [ ] TLS 1.2 ou superior

### Cabeçalhos

- [ ] Cabeçalho Authorization presente
- [ ] Proteção CSRF (se aplicável)
- [ ] Versão da API nos cabeçalhos
- [ ] Rastreamento por request ID
- [ ] User-Agent presente

### Segurança das requisições

- [ ] Timeout configurado (10s no máximo)
- [ ] Novas tentativas com backoff
- [ ] Rate limiting no cliente
- [ ] Validação das requisições
- [ ] Validação das respostas

---

## 3. Validação de entradas

### Entradas do usuário

- [ ] Validação com Zod/Yup
- [ ] Sanitização antes da exibição
- [ ] Comprimento máximo aplicado
- [ ] Verificação estrita de tipos
- [ ] Validação segura por regex

### Formulários

- [ ] Validação de e-mail
- [ ] Exigência de senha forte
- [ ] Caracteres especiais tratados
- [ ] Injeção de SQL prevenida (backend)
- [ ] Prevenção de XSS

### URL e deep links

- [ ] Validação de URL
- [ ] Validação do esquema dos deep links
- [ ] Sanitização de parâmetros
- [ ] Lista de hosts permitidos
- [ ] Validação de redirecionamentos

---

## 4. Autenticação e autorização

### Autenticação

- [ ] Fluxo de login seguro
- [ ] Autenticação biométrica (se disponível)
- [ ] Suporte a 2FA (se exigido)
- [ ] Redefinição de senha segura
- [ ] Bloqueio da conta após várias tentativas

### Autorização

- [ ] Controle de acesso baseado em papéis
- [ ] Verificação de permissões antes das ações
- [ ] Rotas protegidas implementadas
- [ ] Permissões da API validadas
- [ ] Propriedade dos recursos verificada

### Gerenciamento de sessão

- [ ] Timeout de sessão configurado
- [ ] Logout automático por inatividade
- [ ] Sessões simultâneas tratadas
- [ ] Revogação de sessão
- [ ] "Lembrar de mim" seguro

---

## 5. Segurança do código

### Dependências

- [ ] `npm audit` limpo (0 vulnerabilidades)
- [ ] Dependências atualizadas
- [ ] Nenhum pacote suspeito
- [ ] Lock file commitado
- [ ] Atualizações regulares planejadas

### Qualidade do código

- [ ] Regras de segurança do ESLint
- [ ] Modo strict do TypeScript
- [ ] Sem uso de `eval()`
- [ ] Sem `dangerouslySetInnerHTML`
- [ ] Nenhum código ofuscado malicioso

### Gestão de segredos

- [ ] Variáveis de ambiente utilizadas
- [ ] EAS Secrets para produção
- [ ] Arquivos de configuração no gitignore
- [ ] Nenhum segredo nos logs
- [ ] Estratégia de rotação de segredos

---

## 6. Segurança da plataforma

### iOS

- [ ] Acesso ao Keychain configurado
- [ ] NSAllowsArbitraryLoads = false
- [ ] SSL pinning (se crítico)
- [ ] Bloqueio de capturas de tela (se sensível)
- [ ] Touch ID / Face ID configurados

### Android

- [ ] ProGuard / R8 ativado
- [ ] Network security config
- [ ] Certificate pinning (se crítico)
- [ ] Bloqueio de capturas de tela (se sensível)
- [ ] Digital / rosto configurados

### Permissões

- [ ] Permissões mínimas
- [ ] Permissões em tempo de execução tratadas
- [ ] Justificativa da permissão exibida
- [ ] Permissões negadas tratadas
- [ ] Permissões documentadas

---

## 7. Segurança de rede

### Comunicação

- [ ] Somente HTTPS
- [ ] Sem conteúdo misto
- [ ] Validação de certificados
- [ ] Pinning (alta segurança)
- [ ] Sem tráfego em texto puro

### Dados em trânsito

- [ ] Dados sensíveis criptografados
- [ ] Sem credenciais na URL
- [ ] POST para dados sensíveis
- [ ] Uploads de arquivos protegidos
- [ ] Validação de downloads

---

## 8. Segurança offline

### Dados locais

- [ ] Dados sensíveis criptografados
- [ ] Invalidação do cache
- [ ] Limpeza de dados antigos
- [ ] Autenticação offline segura
- [ ] Conflitos de sincronização tratados

### Limpeza do armazenamento

- [ ] O logout limpa o cache
- [ ] Arquivos temporários excluídos
- [ ] Imagens armazenadas em cache com segurança
- [ ] Banco de dados criptografado
- [ ] Backup criptografado

---

## 9. Tratamento de erros

### Mensagens de erro

- [ ] Sem informações sensíveis nos erros
- [ ] Erros genéricos para os usuários
- [ ] Logs detalhados apenas no servidor
- [ ] Stack traces ocultos (produção)
- [ ] Rastreamento de erros configurado

### Logging

- [ ] Nenhuma credencial registrada
- [ ] Nenhum dado pessoal registrado
- [ ] Logs sanitizados
- [ ] Rotação de logs configurada
- [ ] Relatórios de falhas protegidos

---

## 10. Segurança de terceiros

### SDKs

- [ ] SDKs de fontes confiáveis
- [ ] Políticas de privacidade revisadas
- [ ] Compartilhamento de dados documentado
- [ ] Permissões mínimas
- [ ] Analytics anonimizado

### APIs

- [ ] APIs de terceiros protegidas
- [ ] Chaves de API nos segredos
- [ ] OAuth implementado corretamente
- [ ] Escopo mínimo
- [ ] Tokens revogáveis

---

## 11. Segurança de WebView (se usada)

- [ ] Somente HTTPS
- [ ] Injeção de JavaScript impedida
- [ ] Acesso a arquivos restrito
- [ ] Content Security Policy
- [ ] Lista de domínios permitidos

---

## 12. Segurança biométrica

- [ ] Alternativa por código de acesso
- [ ] Cadastro verificado
- [ ] Elemento seguro utilizado
- [ ] Dados biométricos nunca armazenados
- [ ] Privacidade respeitada

---

## 13. Ofuscação de código (produção)

- [ ] Código ofuscado (Hermes)
- [ ] Source maps não incluídos
- [ ] Informações de depuração removidas
- [ ] Logs de console removidos
- [ ] Código morto eliminado

---

## 14. Conformidade

### GDPR (se UE)

- [ ] Política de privacidade
- [ ] Gestão de consentimento
- [ ] Recurso de exportação de dados
- [ ] Recurso de exclusão de dados
- [ ] Consentimento de cookies

### CCPA (se EUA/Califórnia)

- [ ] Opção de não venda dos dados
- [ ] Divulgação de dados
- [ ] Direito de exclusão
- [ ] Aviso de privacidade

### HIPAA (se dados de saúde)

- [ ] Criptografia em repouso
- [ ] Criptografia em trânsito
- [ ] Controles de acesso
- [ ] Log de auditoria
- [ ] BAA em vigor

---

## 15. Monitoramento e resposta

### Monitoramento

- [ ] Incidentes de segurança acompanhados
- [ ] Detecção de anomalias
- [ ] Monitoramento de falhas de autenticação
- [ ] Detecção de abuso da API
- [ ] Monitoramento de desempenho

### Resposta a incidentes

- [ ] Plano de resposta documentado
- [ ] Lista de contatos atualizada
- [ ] Procedimento de rollback
- [ ] Plano de comunicação
- [ ] Processo de post-mortem

---

## 16. Testes

### Testes de segurança

- [ ] Teste de intrusão realizado
- [ ] OWASP Mobile Top 10 verificado
- [ ] Man-in-the-middle testado
- [ ] Sequestro de sessão testado
- [ ] Injeção de SQL testada (backend)

### Análise de código

- [ ] Análise estática executada
- [ ] Análise dinâmica executada
- [ ] Análise de dependências
- [ ] Varredura de segredos
- [ ] Conformidade de licenças

---

## Verificação final

- [ ] Todos os itens críticos tratados
- [ ] Itens de severidade alta corrigidos
- [ ] Itens de severidade média planejados
- [ ] Documentação atualizada
- [ ] Equipe treinada

---

## Pontuação de segurança

- **Crítico**: ___ / ___ ✅
- **Alto**: ___ / ___ ✅
- **Médio**: ___ / ___ ⚠️
- **Baixo**: ___ / ___ ℹ️

---

**Segurança não é um recurso, é um requisito.**

Relatório gerado em: {{DATE}}
Auditor: {{NAME}}
