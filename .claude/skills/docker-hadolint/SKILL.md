---
name: docker-hadolint
description: Docker & Hadolint validation (2026). Use when working with Docker, containers, or validating Dockerfiles.
context: fork
---

# Docker & Hadolint (2026)

## Versions (décembre 2026)

- **Docker Engine** : 29.10.2 (29.10.2 : CVE-2026-115540 jonctions Windows, BuildKit 0.35.2 — CVE-2026-147362 à 147369 et CVE-2026-148832 : écritures hors du répertoire d’état, plantages du démon, empoisonnement du cache ; 29.10.1 : CVE-2026-135844 : lectures non bornées des fichiers user/group/ID mapping ; CVE-2026-135124 : un processus du conteneur pouvait rendre inscriptible un bind mount en lecture seule pendant un `docker cp`)  
  Source : https://docs.docker.com/engine/release-notes/29/
- **Rupture 29.10.0** : si `insecure-registries` est configuré explicitement, les registres de boucle locale (loopback) ne sont plus traités comme non sécurisés ; ajouter `localhost:5000` à la liste ou configurer TLS. `"insecure-registries": []` désactive tous les registres non sécurisés par défaut.
- **API Engine 1.57** : spécification désormais en OpenAPI 3.2 (copie Swagger 2.0 `api/docs/v1.57-swagger.yaml` pour la transition). Nouveautés 29.10 : `/etc/docker/containerd.d/` (personnalisation de containerd embarqué), jobs expérimentaux (`--enable-extension org.mobyproject.jobs.v0`). Option `default-stop-timeout` (daemon) ; fonctionnalité `lazy-pull` (containerd image store).
- **Docker Compose** : 5.8.1 (champ `version:` obsolète, à ne plus écrire)  
  Source : https://github.com/docker/compose/releases
- **Buildx** : >= 0.38.1 (CVE-2026-121541 / CVE-2026-121542 / CVE-2026-93325 : contournement du consentement aux entitlements Bake)  
  Source : https://github.com/docker/buildx/security/advisories
- **Hadolint** : v2.17.0 (version stable pinnée)  
  Source : https://github.com/hadolint/hadolint/releases/tag/v2.17.0

## Validation Hadolint

**TOUJOURS utiliser la version pinnée `v2.17.0`** (jamais `latest` ou sans tag).

```bash
# Validation Dockerfile
docker run --rm -i hadolint/hadolint:v2.17.0 < Dockerfile

# Validation via Makefile (recommandé)
make hadolint
```

## Best Practices 2026

### BuildKit Cache Mounts
```dockerfile
FROM composer:2
WORKDIR /app
COPY composer.json composer.lock ./
RUN --mount=type=cache,target=/tmp/cache \
    composer install --no-dev --no-scripts
```
**Bénéfice** : Réduction temps build de 40-60%  
**Source** : https://docs.docker.com/build/cache/

### BuildKit Secrets
```dockerfile
FROM composer:2
WORKDIR /app
COPY composer.json composer.lock ./
RUN --mount=type=secret,id=composer_token \
    COMPOSER_AUTH="$(cat /run/secrets/composer_token)" composer install
```
**Bénéfice** : Aucun secret dans l'image finale  
**Source** : https://docs.docker.com/build/building/secrets/

### Multi-Stage Builds
```dockerfile
FROM composer:2 AS builder
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts

FROM php:8.5-fpm-alpine AS runtime
COPY --from=builder /app /app
```
**Bénéfice** : Réduction taille image de 60-97%  
**Source** : https://docs.docker.com/build/building/multi-stage/

### Images Distroless
Distroless ne fournit **aucune image PHP** (uniquement `static`, `base`, `cc`, Java, Node.js, Python 3) : pour PHP, garder l'image officielle en multi-stage. Exemple pour un binaire statique :
```dockerfile
FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=builder /app/server /server
ENTRYPOINT ["/server"]
```
**Bénéfice** : Surface d'attaque minimale (ni shell ni gestionnaire de paquets)  
**Source** : https://github.com/GoogleContainerTools/distroless

## Documentation Complète

Voir `@.claude/references/symfony/docker.md` pour architecture complète et exemples.
