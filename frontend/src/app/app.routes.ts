import { Routes } from '@angular/router';
import { PromptList } from './components/prompts/prompt-list/prompt-list';
import { PromptForm } from './components/prompts/prompt-form/prompt-form';
import { AuthForm } from './components/auth/auth-form/auth-form';
import { authGuard } from './guards/auth-guard';


export const routes: Routes = [
    { path: '', redirectTo: 'prompts', pathMatch: 'full' },
    { path: 'auth', component: AuthForm },
    { path: 'prompts', component: PromptList },
    { path: 'prompts/create', component: PromptForm, canActivate: [authGuard] },
    { path: 'prompts/:promptId/edit', component: PromptForm, canActivate: [authGuard] }
];
