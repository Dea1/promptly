import { Routes } from '@angular/router';
import { PromptList } from './components/prompts/prompt-list/prompt-list';
import { PromptForm } from './components/prompts/prompt-form/prompt-form';
import { AuthForm } from './components/auth/auth-form/auth-form';


export const routes: Routes = [
    { path: '', redirectTo: 'prompts', pathMatch: 'full' },
    { path: 'auth', component: AuthForm },
    { path: 'prompts', component: PromptList },
    { path: 'prompts/create', component: PromptForm },
    { path: 'prompts/:promptId/edit', component: PromptForm }
];
