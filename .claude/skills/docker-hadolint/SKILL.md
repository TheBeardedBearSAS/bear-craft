---
name: docker-hadolint
description: Docker & Hadolint validation (2026). Use when working with Docker, containers, or validating Dockerfiles.
context: fork
---

# Docker & Hadolint (2026)

## Versions (décembre 2026)

- **Docker Engine** : 29.10.1 (correctifs CVE-2026-135844 : lectures non bornées des fichiers user/group/ID mapping ; CVE-2026-135124 : un processus du conteneur pouvait rendre inscriptible un bind mount en lecture seule pendant un `docker cp`)  
  Source : https://docs.docker.com/engine/release-notes/29/
- **Rupture 29.10.0** : si `insecure-registries` est configuré explicitement, les registres de boucle locale (loopback) ne sont plus traités comme non sécurisés ; ajouter `localhost:5000` à la liste ou configurer TLS. `"insecure-registries": []` désactive tous les registres non sécurisés par défaut.
- **API Engine 1.57** : spécification désormais en OpenAPI 3.2 (copie Swagger 2.0 `api/docs/v1.57-swagger.yaml` pour la transition). Nouveautés 29.10 : `/etc/docker/containerd.d/` (personnalisation de containerd embarqué), jobs expérimentaux (`--enable-extension org.mobyproject.jobs.v0`). Option `default-stop-timeout` (daemon) ; fonctionnalité `lazy-pull` (containerd image store).
- **Docker Compose** : 5.8.1 (champ `version:` obsolète, à ne plus écrire)  
  Source : https://github.com/docker/compose/releases
- **Hadolint** : v2.15.1 (version stable pinnée)  
  Source : https://github.com/hadolint/hadolint/releases/tag/v2.15.1

## Validation Hadolint

**TOUJOURS utiliser la version pinnée `v2.15.1`** (jamais `latest` ou sans tag).

```bash
# Validation Dockerfile
docker run --rm -i hadolint/hadolint:v2.15.1 < Dockerfile

# Validation via Makefile (recommandé)
make hadolint
```

## Best Practices 2026

### BuildKit Cache Mounts
```dockerfile
RUN --mount=type=cache,target=/var/cache/apk \
    apk add --no-cache postgresql-dev
```
**Bénéfice** : Réduction temps build de 40-60%  
**Source** : https://docs.docker.com/build/cache/

### BuildKit Secrets
```dockerfile
RUN --mount=type=secret,id=composer_token \
    COMPOSER_AUTH="$(cat /run/secrets/composer_token)" composer install
```
**Bénéfice** : Aucun secret dans l'image finale  
**Source** : https://docs.docker.com/build/building/secrets/

### Multi-Stage Builds
```dockerfile
FROM php:8.4-fpm-alpine AS builder
RUN composer install

FROM php:8.4-fpm-alpine AS runtime
COPY --from=builder /app /app
```
**Bénéfice** : Réduction taille image de 60-97%  
**Source** : https://docs.docker.com/build/building/multi-stage/

### Images Distroless
```dockerfile
FROM gcr.io/distroless/php8.4-fpm
COPY --from=builder /app /app
```
**Bénéfice** : Surface d'attaque minimale, CVE réduites de 90%  
**Source** : https://github.com/GoogleContainerTools/distroless

## Documentation Complète

Voir `@.claude/references/symfony/docker.md` pour architecture complète et exemples.
