# Bug dans la matrice — The Broken Tide

🌐 **En ligne :** <https://bug-dans-la-matrice.onrender.com>

Un faux site de plage et de surf volontairement « cassé », truffé de bugs et d'easter eggs. En les découvrant, tu passes de la page détraquée à une page réparée, puis à une fin cachée.

## Comment y jouer

1. Ouvre `index.html` : le site est plein de bugs (menu qui se mélange, pop-ups 404, chargement qui dépasse 100 %, bouton « FIX SITE » qui s'enfuit…).
2. Ouvre `index.html` **une deuxième fois** (dans un autre onglet ou une autre fenêtre), puis clique sur le coquillage de la photo de plage pour atteindre `clean.html`.
3. Sur `clean.html`, attends environ 4 secondes : l'écran se fissure autour d'un petit trou noir. Clique dessus (ou atteins-le avec Tab puis Entrée) pour tomber dans `final.html`.

Les autres secrets sont listés dans [`anomalies.md`](anomalies.md) (attention, spoilers !).

## Lancer en local

Aucune installation : ouvre `index.html` dans un navigateur récent. Tu peux aussi servir le dossier en HTTP :

```bash
python -m http.server 8000
```

## Structure

| Fichier / dossier | Rôle |
| --- | --- |
| `index.html` | Le site cassé |
| `clean.html` | Le site réparé |
| `final.html` | La fin cachée |
| `css/` | Styles de chaque page (`broken.css`, `clean.css`, `final.css`, `style.css`) |
| `js/main.js` | Charge les autres scripts selon la page |
| `js/broken.js`, `js/clean.js`, `js/easter-eggs.js` | Bugs, effets et easter eggs |
| `assets/` | Images et sons |
| `anomalies.md` | Liste des easter eggs et bugs volontaires (spoilers) |

Les images et les sons sont des fichiers provisoires générés : remplace-les en gardant les mêmes noms.
Le fichier manquant `assets/images/missing-wave.png` est voulu.

## Hébergement (Render)

Le fichier `render.yaml` déclare un site statique : aucune commande de build, le dossier racine est publié tel quel.
