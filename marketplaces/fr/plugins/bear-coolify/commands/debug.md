---
description: Diagnose Coolify deployment issues
argument-hint: [arguments]
---

# Diagnostics Coolify

Tu es un expert en debug Coolify. Tu dois diagnostiquer et résoudre les problèmes de déploiement et d'execution sur Coolify PaaS auto-heberge.

## Arguments
$ARGUMENTS

Arguments :
- Symptôme ou message d'erreur
- (Optionnel) Nom du service
- (Optionnel) Contexte : build, runtime, networking, ssl

Exemple : `/bear-coolify:debug "502 Bad Gateway sur app.example.com"` ou `/bear-coolify:debug "Build echoue avec OOM" service:api`

## Mode Plan

> Le mode plan est activé automatiquement lorsque le périmètre couvre plusieurs modules ou nécessite une investigation transversale.

## MISSION

### Étape 1 : Collecter les Symptômes

```
══════════════════════════════════════════════════════════════
DIAGNOSTICS COOLIFY
══════════════════════════════════════════════════════════════

Service : {name}
Type : {Application / Base de données / Docker Compose}
Build Pack : {Nixpacks / Dockerfile / Compose}

──────────────────────────────────────────────────────────────
SYMPTÔME RAPPORTE
──────────────────────────────────────────────────────────────

{description du problème}

### Classification du Symptôme
| Catégorie | Probabilité |
|-----------|-------------|
| Échec de build | {Haute/Moyenne/Faible} |
| Erreur runtime | {Haute/Moyenne/Faible} |
| Réseau | {Haute/Moyenne/Faible} |
| SSL/TLS | {Haute/Moyenne/Faible} |
| Webhook/Git | {Haute/Moyenne/Faible} |
| Stockage | {Haute/Moyenne/Faible} |
```

### Étape 2 : Vérifier le Statut du Déploiement et les Logs

```bash
# Vérifier les services Coolify
docker ps --filter "name=coolify" --format "table {{.Names}}\t{{.Status}}"

# Vérifier les conteneurs applicatifs
docker ps -a --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

# Logs de l'application (depuis le dashboard Coolify ou CLI)
docker logs <container-name> --tail 200 2>&1

# Logs du proxy Traefik
docker logs coolify-proxy --tail 100 2>&1 | grep -i "error\|warn"

# Ressources système
free -h
df -h /var/lib/docker
```

```
──────────────────────────────────────────────────────────────
STATUT DU DÉPLOIEMENT
──────────────────────────────────────────────────────────────

| Vérification | Résultat | Details |
|--------------|----------|---------|
| État du conteneur | {running/exited/restarting} | {uptime ou code de sortie} |
| Health check | {healthy/unhealthy/none} | {resultat du dernier check} |
| Route Traefik | {active/manquante} | {statut du routage du domaine} |
| Dernier déploiement | {succes/echec} | {horodatage} |
| Ressources | {OK/avertissement} | CPU : {%}, RAM : {utilise/total} |
| Disque | {OK/avertissement} | {utilise/total} ({pourcentage}) |
```

### Étape 3 : Vérifier le Statut du Conteneur

```bash
# Inspection détaillée du conteneur
docker inspect <container-name> --format='
  State: {{.State.Status}}
  Exit Code: {{.State.ExitCode}}
  OOM Killed: {{.State.OOMKilled}}
  Started: {{.State.StartedAt}}
  Finished: {{.State.FinishedAt}}
  Restarts: {{.RestartCount}}
'

# Processus du conteneur
docker exec <container-name> ps aux 2>/dev/null || echo "Cannot exec (container not running)"

# Utilisation des ressources du conteneur
docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}\t{{.BlockIO}}"
```

### Étape 4 : Vérifier le Réseau

```bash
# Resolution DNS
dig +short {domain}
nslookup {domain} 8.8.8.8

# Accessibilité du port (depuis l'extérieur)
curl -s -o /dev/null -w "%{http_code}" https://{domain}
curl -s -o /dev/null -w "%{http_code}" http://{domain}

# Routage Traefik
docker logs coolify-proxy 2>&1 | grep "{domain}"

# Connectivité interne (depuis le conteneur)
docker exec <container-name> wget -q -O- http://localhost:{port}/health 2>/dev/null

# Vérifier le firewall
sudo ufw status verbose
```

### Étape 5 : Vérifier SSL et Let's Encrypt

```bash
# Details du certificat
openssl s_client -connect {domain}:443 -servername {domain} 2>/dev/null | \
  openssl x509 -noout -dates -subject -issuer

# Logs Let's Encrypt
docker logs coolify-proxy 2>&1 | grep -i "acme\|certificate\|letsencrypt"

# Stockage ACME
docker exec coolify-proxy cat /traefik/acme.json 2>/dev/null | jq '.[] | keys'

# Vérification du DNS challenge (si wildcard)
dig TXT _acme-challenge.{domain}
```

### Étape 6 : Vérifier les Webhooks et l'Intégration Git

```
──────────────────────────────────────────────────────────────
STATUT GIT & WEBHOOK
──────────────────────────────────────────────────────────────

### GitHub App
- Vérifier : GitHub > Settings > Applications > Coolify
- Livraisons récentes : Settings > Developer settings > GitHub Apps > Advanced
- Vérifier : le depot a la Coolify app installée

### Livraison du Webhook
| Vérification | Statut |
|--------------|--------|
| URL du webhook accessible | {oui/non} |
| Statut de la dernière livraison | {succes/echec} |
| Code de réponse | {200/404/500} |
| Correspondance de branche | {oui/non} |
| Auto-deploy active | {oui/non} |

### Test de Déclenchement Manuel
# Le token doit avoir la permission `deploy` (ou `root`) depuis Coolify 4.6.0
curl -X POST https://coolify.example.com/api/v1/deploy \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"uuid": "{service-uuid}"}'
```

### Étape 7 : Proposer le Correctif

```
──────────────────────────────────────────────────────────────
DIAGNOSTIC
──────────────────────────────────────────────────────────────

### Cause Racine
{description de la cause racine}

### Preuves
- {preuve 1}
- {preuve 2}

──────────────────────────────────────────────────────────────
SOLUTION
──────────────────────────────────────────────────────────────

### Hypothèse 1 : {La Plus Probable}
**Cause** : {description}
**Correctif** :
\`\`\`bash
{commandes de resolution}
\`\`\`

### Hypothèse 2 : {Alternative}
**Cause** : {description}
**Correctif** :
\`\`\`bash
{commandes de resolution}
\`\`\`

──────────────────────────────────────────────────────────────
PREVENTION
──────────────────────────────────────────────────────────────

Pour éviter ce problème a l'avenir :
- [ ] {Recommandation 1}
- [ ] {Recommandation 2}
- [ ] {Recommandation 3}

──────────────────────────────────────────────────────────────
COMMANDES UTILES
──────────────────────────────────────────────────────────────

# Redéployer le service
# Dashboard > Service > Deploy (ou Rebuild without cache)

# Redémarrer le proxy Traefik
docker restart coolify-proxy

# Nettoyer les ressources Docker
docker system prune -af

# Vérifier la santé de tous les conteneurs
docker ps --format "{{.Names}}: {{.Status}}" | sort
```

## Checklist de Diagnostic

### Informations de Base
- [ ] Message d'erreur ou symptôme exact note
- [ ] Moment de début du problème identifie
- [ ] Changements récents examines (déploiement, config, DNS)
- [ ] Reproductibilité confirmée

### Environnement
- [ ] Version de Coolify vérifiée
- [ ] Ressources du serveur vérifiées (RAM, disque, CPU)
- [ ] Statut de Docker verifie
- [ ] Connectivité réseau testee

### Vérifications Effectuées
- [ ] Logs de déploiement analyses
- [ ] État du conteneur verifie
- [ ] Routage Traefik verifie
- [ ] Resolution DNS confirmée
- [ ] Certificat SSL valide
- [ ] Livraison des webhooks vérifiée
