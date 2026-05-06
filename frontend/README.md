# Promptly - Frontend

Application cliente Angular 21 pour consulter, créer, modifier et voter sur des prompts.

## Architecture
- `src/app/app.routes.ts` : navigation
- `src/app/services/auth-service.ts` : login, logout
- `src/app/services/prompt-service.ts` : appel API prompts, upvote/downvote
- `src/app/components/auth/auth-form/` : formulaire d'authentification
- `src/app/components/prompts/prompt-list/` : affichage des prompts
- `src/app/components/prompts/prompt-form/` : création et édition de prompt
- `src/app/guards/auth-guard.ts` : protège les pages de création/édition

## Installation
```bash
cd frontend
npm install
```

## Démarrage
```bash
npm start
```

Ouvrir ensuite `http://localhost:4200/`.

## Configuration
L'URL du backend se trouve dans `src/environments/environment.ts` et `src/environments/environment.development.ts`.

## Tests
```bash
npm test
```

## Notes
- Le frontend utilise `HttpClient` pour consommer l'API backend.
- Les routes `prompts/create` et `prompts/:promptId/edit` sont protégées par un guard.
