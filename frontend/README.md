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

## Captures d'écran

Les screenshots montrent l'application en mode développement, thème light

- Liste des prompts - utilisateur connecté (hana)

<img width="1282" height="777" alt="promptly-sun-mode" src="https://github.com/user-attachments/assets/ce3758bc-f0de-4cec-8d63-4130cdd2c6fc" />

- Création d'un prompt - page protegée

<img width="1282" height="777" alt="prompt-create" src="https://github.com/user-attachments/assets/89d78eab-ff1e-44af-8aa9-b462b793f2db" />

