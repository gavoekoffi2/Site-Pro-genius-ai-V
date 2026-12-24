# Pro Genius AI — Site officiel

Site vitrine de **Pro Genius AI**, startup africaine spécialisée en intelligence artificielle.

> Nous ne remplaçons pas l'humain. Nous augmentons ses capacités.

## Stack

- **Next.js 15** (App Router, Turbopack), **React 19**, **TypeScript**
- **Tailwind CSS 4** : jetons de couleur et classes dans `app/globals.css`
- **Three.js** (sans surcouche) : nuage de particules et globe, chargés à l'approche
- **Lenis** : inertie du défilement
- **Lucide** : icônes

Les intentions de design sont décrites dans [DESIGN.md](DESIGN.md).

## Démarrage

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de production
```

## Architecture

```
app/                    Pages : accueil, à propos, solutions, réalisations (/produits),
                        services, études de cas, blog, carrières, contact
components/
  home/                 Les scènes de l'accueil, dans l'ordre de la page :
                        Hero, Manifeste, Services, Globe, Works, Trajectoire,
                        Equipe, FinalCTA (repris sur les pages intérieures)
  ui/                   Title (titre animé), Button
lib/
  film.ts               Lecteur de film piloté au défilement
  film-cuts.ts          Les deux montages (horizontal, vertical) et l'image du contact
  sound.ts              Musique : deux boucles dosées par le défilement
  scroll.ts             Moteur de défilement partagé et fonctions d'interpolation
  shapes.ts             Les neuf formes du nuage de particules
  geo.ts                Villes et arcs du globe
  data.ts               Produits, réalisations, services, études de cas, articles, offres
  i18n/                 Textes (français par défaut)
public/
  film/                 Images WebP numérotées du film des mains
  son/                  Musique (HeyGen, Lyria 4) et son du contact (ElevenLabs)
  geo/                  Points des continents et du cerveau (binaire compact)
  works/, projects/     Vignettes et captures longues des réalisations
```

## Multilingue

Le français est la langue par défaut (sans préfixe d'URL). Pour ajouter une
langue : dupliquer `lib/i18n/dictionaries/fr.ts`, traduire, puis l'enregistrer
dans `lib/i18n/index.ts`. L'UI ne consomme que `getDictionary()`.

## Configuration de production

- **Domaine** : remplacer `https://progenius.ai` dans `app/layout.tsx`, `app/sitemap.ts`, `app/robots.ts`
- **Identité** : aucun nom de personne n'est affiché sur le site, à la demande du propriétaire
- **E-mail de contact** : `contact.direct.email` (le formulaire envoie via `mailto:`;
  brancher une API route ou un service type Resend pour un envoi serveur)
- **Études de cas** : publiées sans chiffres. Pour en afficher, ajouter `results`
  (valeurs confirmées) à l'étude concernée dans `lib/data.ts`

## Déploiement

Le site tourne sur le VPS Hostinger, dans le projet `progenius-ai-v2` du Docker
Manager, décrit par `deploy/hostinger.yml`. Le conteneur construit le commit indiqué
dans `COMMIT` puis le sert. Pour publier : pousser, remplacer `COMMIT` par le nouvel
identifiant, puis redéployer ce fichier sous le même nom de projet.

L'ancien site (projet `progenius-ai`) tourne toujours, en secours : arrêter
`progenius-ai-v2` suffit pour qu'il reprenne la même adresse.

## Performance et accessibilité

- Le film arrive en vagues (une image sur 8, puis 4, 2, 1) : la scène démarre après
  environ 1 Mo sur ordinateur, 0,4 Mo sur mobile. Connexion lente ou économie de
  données : une image sur deux.
- Seules les images proches de la position courante sont décodées.
- Aucune boucle d'animation ne tourne hors de l'écran.
- Les animations jouent par défaut, même si l'appareil demande moins de mouvement : ces
  visiteurs voient alors, dès l'ouverture, un bouton « Réduire les animations » (aussi
  dans le pied de page) qui passe à une version calme, sans épinglage.
- Musique : environ 2 Mo, téléchargés seulement après le premier clic ou toucher (règle des
  navigateurs). Le bouton la coupe, et ce choix est mémorisé.
- Sans JavaScript ou sans WebGL, tous les textes et liens restent lisibles.
- Pages entièrement statiques, métadonnées, sitemap et robots.
