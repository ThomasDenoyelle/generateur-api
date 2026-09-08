# Generateur API

API REST de generation de fiches de vocabulaire japonais a partir d'un texte.
Le serveur utilise [Hono](https://hono.dev/), [Prisma](https://www.prisma.io/),
PostgreSQL et [Kuromoji](https://github.com/takuyaa/kuromoji.js/) pour analyser
le texte japonais.

## Fonctionnalites

- inscription et connexion par email/mot de passe ;
- analyse d'un texte japonais et generation d'un ensemble de vocabulaire ;
- sauvegarde des ensembles par utilisateur ;
- consultation, suppression et export en JSON ou PDF ;
- dictionnaire local JMdict avec traductions francaises ;
- traduction optionnelle des mots non trouves avec DeepL.

## Prerequis

- Node.js 20 ou une version recente compatible avec TypeScript 7 ;
- npm ou pnpm ;
- Docker et Docker Compose si PostgreSQL n'est pas deja installe.

## Installation

### 1. Installer les dependances

```bash
npm install
```

Avec pnpm :

```bash
pnpm install
```

### 2. Configurer l'environnement

Creer un fichier `.env` a la racine du projet :

```dotenv
DB_NAME=generateur
DB_USER=postgres
DB_PASSWORD=postgres

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/generateur
JWT_SECRET=change-me-in-development

# Optionnel : utilise pour les mots absents du dictionnaire local
# DEEPL_API_KEY=your-deepl-api-key
```

`JWT_SECRET` doit etre remplace par une valeur aleatoire et privee hors du
developpement local.

### 3. Demarrer PostgreSQL

Le fichier `docker-compose.yml` demarre PostgreSQL et Adminer :

```bash
docker compose up -d db adminer
```

- PostgreSQL : `localhost:5432`
- Adminer : http://localhost:8080

Dans Adminer, utiliser `db` comme serveur depuis un conteneur, ou
`localhost` depuis la machine hote, avec les identifiants definis dans `.env`.

### 4. Initialiser la base de donnees

Appliquer les migrations existantes puis generer le client Prisma :

```bash
npx prisma migrate deploy
npx prisma generate
```

Pour importer le dictionnaire JMdict local dans la table `Dictionary` :

```bash
npx tsx src/scripts/importDictionary.ts
```

L'import utilise le fichier `data/jmdict.json` et peut prendre quelques
instants.

## Lancer le serveur

En developpement, avec rechargement automatique :

```bash
npm run dev
```

L'API est disponible sur http://localhost:3000. La route `GET /` renvoie un
message de test.

Pour compiler et lancer la version produite :

```bash
npm run build
npm start
```

## Commandes utiles

| Commande | Description |
| --- | --- |
| `npm run dev` | Lance le serveur en mode developpement |
| `npm run build` | Compile TypeScript dans `dist/` |
| `npm start` | Lance la version compilee |
| `npm run lint` | Verifie le code source |
| `npm run format` | Formate les fichiers TypeScript |
| `npx prisma studio` | Ouvre l'interface d'administration Prisma |

## API

### Authentification

- `POST /api/auth/register` : creer un compte avec `{ "email", "password" }` ;
- `POST /api/auth/login` : se connecter avec `{ "email", "password" }`.

Les routes protegees attendent le token retourne par l'authentification dans
l'en-tete suivant :

```http
Authorization: Bearer <token>
```

### Generation et vocabulaire

- `POST /api/generate` : genere un ensemble a partir de `{ "title", "text" }` ;
- `GET /api/vocabulary-sets` : liste les ensembles de l'utilisateur connecte ;
- `GET /api/vocabulary-sets/:id` : recupere un ensemble ;
- `GET /api/vocabulary-sets/:id/json` : exporte un ensemble en JSON ;
- `GET /api/vocabulary-sets/:id/pdf` : exporte un ensemble en PDF ;
- `DELETE /api/vocabulary-sets/:id` : supprime un ensemble.

Les endpoints de generation et de vocabulaire necessitent une authentification.

## Arreter les services

```bash
docker compose down
```

Les donnees PostgreSQL sont conservees dans le volume Docker `db-data`.
Pour supprimer egalement ces donnees :

```bash
docker compose down -v
```
