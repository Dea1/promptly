import { TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { of } from 'rxjs';

import { PromptCard } from './prompt-card';
import { AuthService } from '../../../services/auth-service';
import { PromptService } from '../../../services/prompt-service';
import { MessageService } from 'primeng/api';
import { LabelsService } from '../../../services/labels-service';
import { ActivatedRoute, Router } from '@angular/router';

describe('PromptCard', () => {
    let mockAuth: Partial<AuthService>;
    let mockPromptService: Partial<PromptService>;
    let mockMessageService: Partial<MessageService>;
    let mockRouter: Partial<Router>;
    //let mockLabels: Partial<LabelsService>;

    const basePrompt = {
        id: 1,
        title: 'My prompt',
        description: 'desc',
        content: 'do something',
        createdAt: new Date().toISOString(),
        score: 0,
        category: { name: 'utils' },
        author: { id: 1, username: 'alice' },
        userVote: null,
    };

    beforeEach(async () => {
        mockAuth = { currentUser: jest.fn().mockReturnValue(null) };
        mockPromptService = {
            upvotePrompt: jest.fn().mockReturnValue(of({ ...basePrompt, score: 1, userVote: 'upvote' })),
            downvotePrompt: jest.fn().mockReturnValue(of({ ...basePrompt, score: -1, userVote: 'downvote' })),
        };
        mockMessageService = { add: jest.fn() };
        mockRouter = { navigate: jest.fn() };
        //mockLabels = { edit: () => 'Edit', copy: () => 'Copy', like: () => 'Like', unlike: () => 'Unlike' };

        await TestBed.configureTestingModule({
            imports: [PromptCard],
            providers: [
                { provide: AuthService, useValue: mockAuth as AuthService },
                { provide: PromptService, useValue: mockPromptService as PromptService },
                { provide: MessageService, useValue: mockMessageService as MessageService },
                { provide: Router, useValue: mockRouter as Router },
                { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => null } } } },
                //{ provide: LabelsService, useValue: mockLabels as LabelsService },
            ],
            schemas: [NO_ERRORS_SCHEMA],
        }).compileComponents();
    });

    it('should create', () => {
        const fixture = TestBed.createComponent(PromptCard);
        fixture.componentRef.setInput('prompt', basePrompt);
        fixture.detectChanges();

        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should navigate to /auth when upvote called without user', () => {
        (mockAuth.currentUser as jest.Mock).mockReturnValue(null);
        const fixture = TestBed.createComponent(PromptCard);
        const instance = fixture.componentInstance;

        fixture.componentRef.setInput('prompt', basePrompt);
        fixture.detectChanges();

        instance.upvote();

        expect((mockRouter.navigate as jest.Mock)).toHaveBeenCalledWith(['/auth']);
        expect((mockPromptService.upvotePrompt as jest.Mock)).not.toHaveBeenCalled();
    });

    it('should call promptService.upvotePrompt and update score when user exists', () => {
        (mockAuth.currentUser as jest.Mock).mockReturnValue({ id: 1 });
        const fixture = TestBed.createComponent(PromptCard);
        const instance = fixture.componentInstance;
        fixture.componentRef.setInput('prompt', basePrompt);
        fixture.detectChanges();

        instance.upvote();

        expect((mockPromptService.upvotePrompt as jest.Mock)).toHaveBeenCalledWith(basePrompt.id);
        expect(instance.score()).toBe(1);
        expect(instance.userVote()).toBe('upvote');
    });

    it('copyToClipboard should write to clipboard and call messageService.add', async () => {
        const writeMock = jest.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'clipboard', {
            value: { writeText: writeMock },
            configurable: true,
        });

        const fixture = TestBed.createComponent(PromptCard);
        const instance = fixture.componentInstance;
        fixture.componentRef.setInput('prompt', basePrompt);
        fixture.detectChanges();

        instance.copyToClipboard();

        // wait for the promise inside from(...) to resolve
        await new Promise((r) => setTimeout(r, 0));

        expect(writeMock).toHaveBeenCalledWith(basePrompt.content);
        expect((mockMessageService.add as jest.Mock)).toHaveBeenCalled();
    });
});
