# Maquette du site PICD

Maquette du futur site internet de la **Plateforme Ivoirienne pour le Cacao Durable (PICD)**.

## Voir la maquette

👉 **https://lasmemel.github.io/PICD-webdesign/**

La maquette est navigable : les menus et boutons mènent d'une page à l'autre, et les pages s'adaptent à l'écran (ordinateur, tablette, téléphone).

## Contenu du dépôt

| Fichier | Contenu |
|---|---|
| `index.html` | Sommaire de la maquette |
| `Main.dc.html` | Page d'accueil |
| `LaPICD.dc.html`, `NosActions.dc.html`, `Coordinations.dc.html`, `Ressources.dc.html`, `Actualites.dc.html`, `Medias.dc.html`, `Contact.dc.html` | Pages du site |
| `Article*.dc.html`, `Document.dc.html`, `Recherche.dc.html` | Gabarits de contenu |
| `Header.dc.html`, `Footer.dc.html` | En-tête et pied de page communs |
| `DesignSystem.dc.html`, `Animations.dc.html` | Charte graphique |
| `Accueil[B-E].dc.html` | Pistes graphiques explorées |
| `assets/` | Photos et logos |
| `support.js` | Petit script qui affiche les pages dans le navigateur |

## Ouvrir en local

Les pages chargent l'en-tête et le pied de page depuis des fichiers voisins : il faut donc les servir via un petit serveur web plutôt qu'en double-cliquant. Par exemple :

```
python3 -m http.server
```

puis ouvrir http://localhost:8000.

Les textes entre crochets `[…]` sont des contenus à fournir.
