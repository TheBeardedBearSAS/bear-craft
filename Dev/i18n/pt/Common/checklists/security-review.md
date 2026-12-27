# Checklist de Revisão de Segurança

## OWASP Top 10 (2025)

### A01:2025 - Broken Access Control

- [ ] Verificação de autorização em cada endpoint
- [ ] Sem acesso direto a objetos por ID sem verificação
- [ ] CORS configurado corretamente
- [ ] Tokens JWT validados no servidor
- [ ] Princípio do menor privilégio aplicado
- [ ] Não há possibilidade de escalação de privilégio
- [ ] URLs validadas no servidor
- [ ] Whitelist de domínios permitidos
- [ ] Sem acesso a metadados da nuvem
- [ ] Resolução DNS controlada

### A02:2025 - Security Misconfiguration

- [ ] Headers de segurança configurados (CSP, HSTS, X-Frame-Options)
- [ ] Modo debug desativado em produção
- [ ] Erros genéricos em produção (sem stack traces)
- [ ] Permissões de arquivo restritivas
- [ ] Serviços não utilizados desativados

### A03:2025 - Software Supply Chain Failures

- [ ] Auditoria de dependências realizada (npm audit, safety check)
- [ ] Sem vulnerabilidades críticas conhecidas
- [ ] Dependências atualizadas
- [ ] Fontes de pacotes verificadas
- [ ] Lockfile presente e atualizado
- [ ] SBOM gerado a cada build (CycloneDX 1.7 ou SPDX 3)
- [ ] CI/CD reforçada: branches protegidas, separação de funções, artefatos assinados

### A04:2025 - Cryptographic Failures

- [ ] Dados sensíveis criptografados em repouso
- [ ] Dados sensíveis criptografados em trânsito (HTTPS)
- [ ] Algoritmos de criptografia atualizados (sem MD5, SHA1)
- [ ] Chaves de criptografia armazenadas com segurança
- [ ] Senhas com hash Argon2id (bcrypt apenas como alternativa legacy)
- [ ] Sem secrets no código-fonte

### A05:2025 - Injection

- [ ] Queries SQL parametrizadas (prepared statements)
- [ ] Validação e sanitização de entrada
- [ ] Escape de saída (XSS)
- [ ] Sem avaliação de código dinâmico
- [ ] LDAP/XML/OS injection verificado
- [ ] Headers HTTP sanitizados

### A06:2025 - Insecure Design

- [ ] Modelagem de ameaças realizada
- [ ] Rate limiting implementado
- [ ] Limites de recursos definidos
- [ ] Defesa em profundidade aplicada

### A07:2025 - Authentication Failures

- [ ] Política de senhas: mínimo de 15 caracteres (8 com MFA), sem regras de composição, lista de bloqueio de senhas comprometidas
- [ ] Proteção contra brute force
- [ ] MFA disponível/obrigatório para admins
- [ ] Sessão invalidada após logout
- [ ] Tokens com expiração razoável
- [ ] Sem credenciais padrão

### A08:2025 - Software or Data Integrity Failures

- [ ] Integridade do pipeline CI/CD verificada
- [ ] Assinaturas de pacotes verificadas
- [ ] Sem desserialização insegura
- [ ] SRI (Subresource Integrity) para CDNs
- [ ] Atualizações automáticas seguras

### A09:2025 - Security Logging and Alerting Failures

- [ ] Eventos de segurança logados (login, falhas, acessos)
- [ ] Logs protegidos contra modificação
- [ ] Sem dados sensíveis nos logs
- [ ] Alertas em eventos suspeitos
- [ ] Retenção de logs conforme

### A10:2025 - Mishandling of Exceptional Conditions

- [ ] Falhar com segurança (sem dados expostos em erro)
- [ ] Erros tratados onde ocorrem, handler global de exceções como rede de segurança
- [ ] Transação revertida em caso de erro (fail closed)
- [ ] Entradas e estados anormais testados

---

## Checklist por Componente

### API / Backend

- [ ] Autenticação em todos os endpoints sensíveis
- [ ] Autorização verificada (RBAC/ABAC)
- [ ] Validação de entrada rigorosa
- [ ] Encoding de saída
- [ ] Rate limiting por IP/usuário
- [ ] Timeouts configurados
- [ ] CORS restritivo

### Banco de Dados

- [ ] Acesso com conta de privilégio limitado
- [ ] Sem acesso direto da internet
- [ ] Criptografia de dados sensíveis
- [ ] Backups criptografados
- [ ] Auditoria de acessos ativada

### Frontend

- [ ] Content Security Policy (CSP)
- [ ] Sanitização de dados exibidos
- [ ] Sem secrets no código JS
- [ ] HTTPS forçado
- [ ] Cookies seguros (HttpOnly, Secure, SameSite)

### Mobile

- [ ] Certificate pinning
- [ ] Armazenamento seguro (Keychain/Keystore)
- [ ] Sem dados sensíveis em plain text
- [ ] Anti-tampering
- [ ] Ofuscação de código

### Infraestrutura

- [ ] Firewall configurado
- [ ] VPC/rede isolada
- [ ] Secrets em vault (não em env vars)
- [ ] Logs centralizados
- [ ] Monitoramento de segurança

---

## Testes de Segurança

### Testes Automatizados

- [ ] SAST (análise estática) passou
- [ ] DAST (análise dinâmica) passou
- [ ] Scan de dependências passou
- [ ] Scan de containers passou (se aplicável)

### Testes Manuais

- [ ] Teste de penetração (se mudança importante)
- [ ] Revisão de código de segurança
- [ ] Teste de cenários de ataque comuns

---

## Documentação de Segurança

- [ ] Política de segurança documentada
- [ ] Processo de resposta a incidentes
- [ ] Contato de segurança definido
- [ ] Política de divulgação responsável

---

## Decisão

- [ ] ✅ **Aprovado** - Sem problemas de segurança
- [ ] ⚠️ **Preocupações** - Pontos a verificar/melhorar
- [ ] ❌ **Bloqueado** - Vulnerabilidades críticas a corrigir
