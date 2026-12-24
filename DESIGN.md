# Design de Pro Genius AI

## Idée : « Le contact allume le jour »

Le site s'ouvre de nuit. Au défilement, une main humaine et une main robotique
s'approchent, se touchent par l'index, et l'énergie du contact envahit l'écran
jusqu'à faire le jour. Tout le reste du site vit dans cette lumière. La nuit ne
revient que deux fois : pour le globe et pour l'invitation finale.

Un seul motif secondaire : **deux points, l'un orange (l'humain), l'autre bleu
(la machine), qui se rejoignent**. On le retrouve dans le chargeur, l'invitation à
défiler, les boutons, la navigation, les cercles de la trajectoire et la page 404.

## Couleurs

| Jeton | Jour | Nuit | Rôle |
| --- | --- | --- | --- |
| `bg` | `#EFF3F6` | `#02040D` | Fond ; le jour est exactement la dernière image du film |
| `fg` | `#071B2D` | `#F2F6FA` | Texte |
| `muted` | `#475D71` | `#9FB2C5` | Texte secondaire |
| `cool` | `#0F62B0` | `#5AAEFF` | Bleu du logo : liens, état actif |
| `warm` | `#B8480A` | `#FF8F45` | Orange du logo : catégories, Afrique |

Les classes `.day` et `.night` changent tous les jetons. Chaque section déclare son
ton avec `data-tone` : la barre de navigation s'y adapte.

## Typographie

Une seule famille, **Archivo**, variable en graisse et en **largeur**. La largeur est
l'instrument : les mains compriment le titre, « Nous augmentons ses capacités »
s'élargit réellement, l'élément actif d'une liste s'ouvre. Montserrat est réservé
au nom dans le logo.

Toujours figer les coupes de ligne d'un titre dont la largeur est animée.

## Scènes de l'accueil

1. **Ouverture** : le film des mains (image par image, au défilement).
2. **Manifeste** : le texte s'encre mot à mot.
3. **Services** : le cerveau du logo en 13 000 particules prend huit formes.
4. **Globe** : l'Afrique s'allume en onde depuis le golfe de Guinée, puis rayonne.
   La mention « visualisation conceptuelle » est obligatoire.
5. **Réalisations** : un couloir 3D entre les 18 projets.
6. **Trajectoire** : quatre panneaux ; les deux cercles finissent par ne faire qu'un.
7. **Équipe et technologies** : bandeau réactif à la vitesse du défilement.
8. **Final** : les mains se rejoignent, le courant passe.

## Musique

Ré majeur, 90 bpm, toujours en retrait. Feutrée pendant la nuit, elle s'ouvre avec la
lumière au contact des index (son dédié). Dans le couloir des projets, une seconde boucle
rythmée la remplace en fondu, et chaque projet pose une note du côté où il passe.

## Règles

- Des filets et de l'espace plutôt que des cartes.
- Pas de surtitre au-dessus de chaque titre, pas de numérotation décorative.
- Une animation doit dire quelque chose du propos ; sinon, on l'enlève.
- Tout état masqué dépend de `.js` : sans script, rien n'est caché.
- Prévoir la version calme (`:root[data-calm]`, `prefersReduced()`) de chaque nouvelle scène.
- Texte courant : contraste d'au moins 4,5:1 sur les deux tons.
