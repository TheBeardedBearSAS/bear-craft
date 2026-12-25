# DESIGN.md — Bear Craft (site de documentation)

Système visuel aligné sur [the-bearded-bear.com](https://the-bearded-bear.com/) et [academy.the-bearded-bear.com](https://academy.the-bearded-bear.com/). Source des jetons : les CSS Tailwind v4 de ces deux sites (relevés au 2026-12-23). Implémentation : `.vitepress/theme/style.css` (jetons `--bb-*` et variables `--vp-*`).

## Principes

- **Famille de marque** : crème `#faf8f5`, brun chaud `#2d2926`, cuivre `#d4a574` / `#8b572a`. Ton sobre et chaleureux, lecture éditoriale.
- **Sombre par défaut** (documentation pleine de code et d'un terminal animé), **clair crème** via le toggle. Les sites de référence n'ont pas de mode sombre : la variante sombre est une extension de marque (hero et footer bruns du site principal).
- **Un accent par mode** : le cuivre clair `#d4a574` n'est lisible que sur fond sombre (6,5 à 7,8:1) ; en clair on utilise le cuivre foncé `#7a5228` (6,5:1 sur `#faf8f5`). Ne jamais utiliser `#d4a574` comme texte sur fond clair (2,1:1).

## Couleurs

| Rôle | Sombre | Clair |
|---|---|---|
| Fond page | `#1a1a1a` | `#faf8f5` |
| Surface / sidebar | `#2d2926` | `#f5f0e8` |
| Fond bloc de code | `#201d1b` | `#f5f0e8` |
| Texte principal | `#faf8f5` | `#1a1a1a` |
| Texte courant secondaire | `#c4c4c4` | `#4a5568` |
| Texte discret | `#a9a49e` | `#5f574d` |
| Marque (liens, actifs) | `#d4a574` (hover `#e0b68a`) | `#7a5228` (hover `#8b572a`) |
| Séparateur | `rgba(250,248,245,.12)` | `#e8e6dc` |
| Succès | `#48bb78` | — |

**Boutons primaires** (identiques dans les deux modes) : fond `#d4a574`, libellé `#1a1a1a` (7,8:1), hover `#e0b68a`, actif `#c98a5a`. Un libellé blanc sur `#d4a574` est interdit (2,2:1).

**Texte courant des docs** : 17px / 1,75, largeur commune 34rem (63-77 caractères mesurés) pour paragraphes, listes et citations ; tableaux, code et filets gardent la pleine colonne. `text-wrap: pretty` (paragraphes) et `balance` (titres).

**Coloration syntaxique** : github-light / github-dark, avec remappage des tokens < 4,5:1 (`.vitepress/config.mts`, transformer `wcag-code-contrast`).

## Typographie

| Usage | Famille | Graisses |
|---|---|---|
| Titres, nom du site | Montserrat Variable | 700, 800 |
| Corps | Source Sans 3 Variable | 400, 600 |
| Code | JetBrains Mono | 400–700 |

Polices self-hostées dans `public/fonts/` (aucune requête tierce), `font-display: swap`, fallbacks métriques sur Arial pour éviter le CLS. Les titres sur plusieurs lignes exigent un `line-height` ≥ 1,2 avec Montserrat.

## Forme

- Rayons : 0,5 rem (boutons, champs), 0,75 rem (icônes, cartes techno), 1 rem (cartes).
- Pas de texte en dégradé, pas de halo coloré décoratif hors du hero.
- Logo : `public/logo-bear.webp` (96 px, mascotte de la marque). Favicon : `public/favicon.png`.

## Garde-fous

- WCAG 2.1 AA (axe) vérifié **dans les deux modes** : `tests/e2e/accessibility.spec.ts`.
- Lighthouse 100 (médiane de 3) : `tests/lighthouse/run.sh`.
- La landing **suit le toggle** comme les docs (`useData().isDark`, même clé `vitepress-theme-appearance`). Ses jetons `--bb-*` sont définis en clair dans `:root` et en sombre dans `.dark` (`style.css`) ; aucune couleur en dur ni style inline dans les composants.
- Jetons d'accent séparés : `--bb-accent` = **texte/trait** (`#7a5228` en clair, `#d4a574` en sombre) ; `--bb-accent-fill` = **remplissage** constant `#d4a574` sous libellé `--bb-on-accent` `#1a1a1a` (7,8:1). Ne jamais poser `--bb-on-accent` sur `--bb-accent`.
- Faux terminaux, commande copiable et fenêtre de démarrage rapide restent **sombres dans les deux modes** via la classe `.bb-dark-scope`, qui réapplique la palette sombre localement.
- Logos de stacks monochromes (`--bb-logo-filter`) ; 8 visibles, le reste replié dans un `<details>`.
- Le terminal animé est mis en pause par un bouton (WCAG 2.2.2) et affiche directement son état final sous `prefers-reduced-motion`.
