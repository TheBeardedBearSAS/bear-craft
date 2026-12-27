# Checklist Security Audit

Audit de sécurité complet pour application React Native.

---

## 1. Stockage des données sensibles

### SecureStore / Keychain

- [ ] Tokens stockés dans SecureStore (iOS Keychain / Android Keystore)
- [ ] Refresh tokens sécurisés
- [ ] API keys non exposées
- [ ] Credentials jamais en plain text
- [ ] Biometric keys protégés

### Code

- [ ] Pas de secrets hardcodés
- [ ] Pas de tokens dans code source
- [ ] Pas de credentials dans logs
- [ ] `.env` dans `.gitignore`
- [ ] Secrets dans EAS Secrets (production)

### Storage

- [ ] MMKV encryption activé (données sensibles)
- [ ] Pas de PII dans AsyncStorage
- [ ] Storage cleared au logout
- [ ] Sauvegarde chiffrée (iOS/Android)

---

## 2. Sécurité des API

### Authentication

- [ ] JWT tokens avec expiration courte
- [ ] Mécanisme de jeton de rafraîchissement
- [ ] Token rotation implémenté
- [ ] Rafraîchissement automatique du jeton
- [ ] La déconnexion efface tous les jetons

### HTTPS

- [ ] Toutes API calls en HTTPS
- [ ] Pas de HTTP en production
- [ ] Certificate pinning (si critique)
- [ ] TLS 1.2+ au minimum

### Headers

- [ ] Authorization header présent
- [ ] CSRF protection (si applicable)
- [ ] API version dans headers
- [ ] Suivi des identifiants de requête
- [ ] User-Agent présent

### Sécurité des requêtes

- [ ] Timeout configuré (10s max)
- [ ] Retry logic avec backoff
- [ ] Rate limiting côté client
- [ ] Validation des requêtes
- [ ] Validation des réponses

---

## 3. Validation des entrées

### Saisie de l'utilisateur

- [ ] Validation avec Zod/Yup
- [ ] Sanitization avant affichage
- [ ] Longueur maximale imposée
- [ ] Type checking strict
- [ ] Regex validation secure

### Forms

- [ ] Validation des e-mails
- [ ] Robustesse des mots de passe imposée
- [ ] Caractères spéciaux pris en charge
- [ ] Injection SQL empêchée (backend)
- [ ] Protection contre le XSS

### URL et deep links

- [ ] Validation des URL
- [ ] Validation du schéma des deep links
- [ ] Assainissement des paramètres
- [ ] Liste blanche des hôtes autorisés
- [ ] Validation des redirections

---

## 4. Authentification et autorisation

### Authentication

- [ ] Parcours de connexion sécurisé
- [ ] Biometric authentication (si disponible)
- [ ] 2FA support (si requis)
- [ ] Password reset secure
- [ ] Account lockout après tentatives

### Authorization

- [ ] Contrôle d'accès basé sur les rôles
- [ ] Permission checks avant actions
- [ ] Routes protégées en place
- [ ] Permissions d'API validées
- [ ] Propriété des ressources vérifiée

### Gestion des sessions

- [ ] Session timeout configuré
- [ ] Automatic logout inactivity
- [ ] Gestion des sessions simultanées
- [ ] Révocation de session
- [ ] Remember me sécurisé

---

## 5. Sécurité du code

### Dependencies

- [ ] `npm audit` propre (0 vulnérabilité)
- [ ] Dependencies à jour
- [ ] Pas de packages suspects
- [ ] Fichier de verrouillage commité
- [ ] Mises à jour régulières planifiées

### Qualité du code

- [ ] Règles de sécurité ESLint
- [ ] Mode strict de TypeScript
- [ ] Aucun usage de `eval()`
- [ ] No `dangerouslySetInnerHTML`
- [ ] Pas de code obfusqué malicieux

### Gestion des secrets

- [ ] Environment variables utilisées
- [ ] EAS Secrets pour production
- [ ] Fichiers de configuration ignorés par Git
- [ ] Aucun secret dans les logs
- [ ] Stratégie de rotation des secrets

---

## 6. Sécurité de la plateforme

### iOS

- [ ] Accès au Keychain configuré
- [ ] NSAllowsArbitraryLoads = false
- [ ] SSL pinning (si critique)
- [ ] Screenshot prevention (si sensible)
- [ ] Touch ID / Face ID configurés

### Android

- [ ] ProGuard / R8 activé
- [ ] Configuration de sécurité réseau
- [ ] Certificate pinning (si critique)
- [ ] Screenshot prevention (si sensible)
- [ ] Empreinte digitale / visage configurés

### Permissions

- [ ] Permissions minimales
- [ ] Permissions à l'exécution gérées
- [ ] Justification des permissions affichée
- [ ] Refus de permission géré
- [ ] Permissions documentées

---

## 7. Sécurité réseau

### Communication

- [ ] HTTPS uniquement
- [ ] Aucun contenu mixte
- [ ] Validation des certificats
- [ ] Pinning (haute sécurité)
- [ ] Aucun trafic en clair

### Données en transit

- [ ] Données sensibles chiffrées
- [ ] Aucun identifiant dans les URL
- [ ] POST pour sensitive data
- [ ] Envois de fichiers sécurisés
- [ ] Validation des téléchargements

---

## 8. Sécurité hors ligne

### Données locales

- [ ] Données sensibles chiffrées
- [ ] Invalidation du cache
- [ ] Nettoyage des anciennes données
- [ ] Offline auth secure
- [ ] Conflits de synchronisation gérés

### Nettoyage du stockage

- [ ] La déconnexion vide le cache
- [ ] Fichiers temporaires supprimés
- [ ] Images mises en cache de façon sécurisée
- [ ] Base de données chiffrée
- [ ] Sauvegarde chiffrée

---

## 9. Gestion des erreurs

### Messages d'erreur

- [ ] Aucune information sensible dans les erreurs
- [ ] Erreurs génériques pour les utilisateurs
- [ ] Logs détaillés côté serveur uniquement
- [ ] Stack traces masquées (production)
- [ ] Suivi des erreurs configuré

### Logging

- [ ] Aucun identifiant journalisé
- [ ] Aucune donnée personnelle (PII) journalisée
- [ ] Logs assainis
- [ ] Rotation des logs configurée
- [ ] Rapports de crash protégés

---

## 10. Sécurité des tiers

### SDKs

- [ ] SDKs trusted sources
- [ ] Politiques de confidentialité examinées
- [ ] Partage de données documenté
- [ ] Permissions minimales
- [ ] Analytique anonymisée

### APIs

- [ ] API tierces sécurisées
- [ ] Clés d'API dans les secrets
- [ ] OAuth correctement implémenté
- [ ] Scope minimal
- [ ] Tokens revocable

---

## 11. WebView Security (si utilisé)

- [ ] HTTPS uniquement
- [ ] Injection JavaScript empêchée
- [ ] Accès aux fichiers restreint
- [ ] Content security policy définie
- [ ] Liste blanche de domaines

---

## 12. Sécurité biométrique

- [ ] Repli sur le code d'accès
- [ ] Enrôlement vérifié
- [ ] Élément sécurisé utilisé
- [ ] Données biométriques jamais stockées
- [ ] Vie privée respectée

---

## 13. Obfuscation du code (production)

- [ ] Code obfusqué (Hermes)
- [ ] Source maps non incluses
- [ ] Informations de débogage retirées
- [ ] Logs de console retirés
- [ ] Code mort éliminé

---

## 14. Compliance

### GDPR (si EU)

- [ ] Politique de confidentialité
- [ ] Gestion du consentement
- [ ] Fonction d'export des données
- [ ] Fonction de suppression des données
- [ ] Consentement aux cookies

### CCPA (si US/CA)

- [ ] Option « ne pas vendre mes données »
- [ ] Information sur la divulgation des données
- [ ] Droit à la suppression
- [ ] Mention d'information sur la confidentialité

### HIPAA (si health data)

- [ ] Chiffrement des données au repos
- [ ] Chiffrement des données en transit
- [ ] Contrôles d'accès
- [ ] Journal d'audit
- [ ] BAA en place

---

## 15. Surveillance et réponse

### Monitoring

- [ ] Incidents de sécurité suivis
- [ ] Détection des anomalies
- [ ] Surveillance des échecs d'authentification
- [ ] Détection des abus d'API
- [ ] Surveillance des performances

### Réponse aux incidents

- [ ] Plan de réponse documenté
- [ ] Liste des contacts à jour
- [ ] Procédure de retour arrière
- [ ] Plan de communication
- [ ] Processus de post-mortem

---

## 16. Testing

### Tests de sécurité

- [ ] Tests d'intrusion effectués
- [ ] OWASP Mobile Top 10 vérifié
- [ ] Man-in-the-middle testé
- [ ] Détournement de session testé
- [ ] Injection SQL testée (backend)

### Analyse du code

- [ ] Analyse statique exécutée
- [ ] Analyse dynamique exécutée
- [ ] Scan des dépendances
- [ ] Recherche de secrets
- [ ] Conformité des licences

---

## Vérification finale

- [ ] Tous les points critiques traités
- [ ] Gravité élevée corrigée
- [ ] Gravité moyenne planifiée
- [ ] Documentation à jour
- [ ] Équipe formée

---

## Score de sécurité

- **Critical**: ___ / ___ ✅
- **High**: ___ / ___ ✅
- **Medium**: ___ / ___ ⚠️
- **Low**: ___ / ___ ℹ️

---

**La sécurité n'est pas une fonctionnalité, c'est une exigence.**

Rapport généré le : {{DATE}}
Auditeur : {{NAME}}
