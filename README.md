# Promptly — Monorepo

Petit projet personnel de catalogue de prompts avec création, édition, votes et authentification.

## Architecture
Monorepo contenant deux applications indépendantes :

- **frontend/** — application cliente Angular 21
- **backend/** — API REST NestJS + Prisma avec authentification JWT, prompts, catégories et votes

## Installation
Chaque dossier a son propre cycle d'installation et de démarrage :

```bash
cd backend
npm install

cd ../frontend
npm install
```

## Démarrage en développement
```bash
cd backend
npm run start:dev
# ou, si vous souhaitez activer l’authentification JWT :
npm run start:auth:dev

cd ../frontend
npm start
```

## Configuration backend
Variables d'environnement importantes :

- `DATABASE_URL` : connexion PostgreSQL
- `JWT_SECRET` : secret JWT
- `AUTH_ENABLED` : `true` pour activer l'authentification, `false` pour mode système

## Base de données locale
Le backend peut utiliser `backend/docker-compose.yml` pour démarrer une base PostgreSQL de développement :

```bash
cd backend
docker compose up -d
```

## Initialisation de données
Le backend propose un script de seed pour insérer des données de démarrage :

```bash
cd backend
npm run prisma:seed
```

## Liens utiles
- `./frontend/README.md` — mode d'emploi frontend
- `./backend/README.md` — mode d'emploi backend

## Ports par défaut en dev
- **frontend** → `http://localhost:4200`
- **backend**  → `http://localhost:3000`

## Captures d'écran

Les screenshots montrent l'application en mode développement, thème dark

- Page de connexion

<img width="1282" height="777" alt="auth" src="https://github.com/user-attachments/assets/2486ec8c-7851-4fc1-b14f-c852a96f8432" />


- Après la connexion, il est redirigé vers la liste de prompts

<img width="1282" height="777" alt="prompts" src="https://github.com/user-attachments/assets/293091cf-cce7-4f6a-8fea-942d688cc305" />

