<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>

# Promptly - Backend

API REST NestJS pour la gestion des prompts, des catégories, des utilisateurs et des votes.

## Architecture
- `src/app.module.ts` : module racine
- `src/auth/` : authentification JWT, login, gardes et stratégie JWT
- `src/prompts/` : contrôleur CRUD + upvote / downvote
- `src/storage/` et `src/prisma.service.ts` : accès à PostgreSQL via Prisma
- `backend/docker-compose.yml` : base de données PostgreSQL de développement

## Installation
```bash
cd backend
npm install
```

## Démarrage
```bash
npm run start:dev
```

### Authentification activée
```bash
npm run start:auth:dev
```

## Base de données locale
```bash
cd backend
docker compose up -d

## Seed de données
```bash
npm run prisma:seed
```

## Configuration
Variables d'environnement utiles :
- `DATABASE_URL` : connexion PostgreSQL
- `JWT_SECRET` : secret JWT
- `AUTH_ENABLED` : `true` pour activer l'authentification, `false` pour utiliser l'utilisateur système


## Commandes utiles
- `npm run start` : démarrage standard
- `npm run start:dev` : mode développement
- `npm run start:auth` : démarrage avec auth activée
- `npm run test` : tests unitaires
- `npm run test:e2e` : tests e2e
- `npm run prisma:seed` : insère des données de démarrage

## Notes
- Les routes de création, mise à jour, suppression et vote sont protégées quand `AUTH_ENABLED=true`.

- Capture d'écran : Interface Swagger de l'API REST

<img width="1282" height="777" alt="api" src="https://github.com/user-attachments/assets/f6f0a779-2320-4b42-b405-eef5cdcfcbef" />

