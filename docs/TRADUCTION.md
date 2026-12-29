# Textes du site : on écrit en français, l'anglais est généré

Le français est la langue source. Chaque texte s'écrit **une seule fois**, en français ; la version anglaise vit dans [`src/i18n/en.json`](../src/i18n/en.json) (texte français → anglais) et se remplit avec une commande.

## Écrire un texte

| Où | Comment |
|---|---|
| Page ou composant serveur | `const { t, tx } = makeT(lang);` puis `t("Mon texte")` |
| Composant client (`"use client"`) | `const { t, tx } = useLang();` puis `t("Mon texte")` |
| Fichier de données (`src/data`, `src/lib/site.js`, `src/config/academy.config.js`) | `msg("Mon texte")`, affiché plus tard avec `tx(valeur)` |
| Texte avec une valeur | `t("Les {count} projets", { count: PROJECTS.length })` |
| Même mot français, sens différent selon l'endroit | `t("À venir", { context: "date" })` ou `msg("En cours", "projet")` |

Les noms propres, URL, noms d'outils (« PyTorch ») restent des chaînes simples : pas besoin de `t()`.

## Générer l'anglais

```bash
npm run translate            # traduit les textes manquants avec Gemini
npm run i18n:check           # liste ce qui manque, sans rien appeler
npm run translate -- --prune # supprime aussi les traductions qui ne servent plus
```

La commande a besoin de `GEMINI_API_KEY` (la même clé que le serveur), dans un fichier `.env.local` à la racine (il n'est pas commité) :

```
GEMINI_API_KEY=...
```

Ensuite, relis le diff de `src/i18n/en.json` avant de commiter. Tu peux corriger une traduction à la main : la commande ne réécrit jamais une traduction existante.

## Si j'oublie de lancer la commande ?

Rien ne casse : la page anglaise affiche le texte français à cet endroit, jusqu'à la prochaine traduction.
