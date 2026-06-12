import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PromptList } from './prompt-list';
import { PromptService } from '../../../services/prompt-service';
import { of, Subject } from 'rxjs';
import { MessageService } from 'primeng/api';
import { Prompt } from '../../../models/prompt.model';

describe('PromptList', () => {
    let component: PromptList;
    let fixture: ComponentFixture<PromptList>;
    let mockPromptService: Partial<PromptService>;
    let mockMessageService: Partial<MessageService>;

    const mockPrompts: Prompt[] = [
        { 
            id: 1, 
            title: 'Product launch email subject ',
            description: '',
            content: 'Write a concise marketing email subject line and the first paragraph to announce a new product feature', 
            author: { id: 1, username: 'Anna' }, 
            category: { id: 1, name: 'Marketing' }, 
            score: 0, 
            userVote: null, 
            createdAt: new Date().toISOString() 
        }
    ];


    beforeEach(async () => {
        mockPromptService = {
            getPrompts: jest.fn().mockReturnValue(of(mockPrompts))
        }
        mockMessageService = { add: jest.fn() };

        await TestBed.configureTestingModule({
            imports: [PromptList],
            providers: [
                { provide: PromptService, useValue: mockPromptService },
                { provide: MessageService, useValue: mockMessageService as MessageService },
            ],
        
        }).compileComponents();

        fixture = TestBed.createComponent(PromptList);
        component = fixture.componentInstance;
        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call PromptService.getPrompts', () => {
        expect(mockPromptService.getPrompts).toHaveBeenCalled();
    });

    it('should render prompt cards after loading', async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        expect(fixture.nativeElement.querySelectorAll('app-prompt-card').length).toBe(1);
        expect(fixture.nativeElement.querySelector('p-progress-spinner')).toBeNull();
    });

    it('should show loading spinner while prompts load', async () => {
        const subject = new Subject<Prompt[]>();
        mockPromptService.getPrompts = jest.fn().mockReturnValue(subject.asObservable());

        // recreate fixture so the component subscribes to the new Observable
        fixture = TestBed.createComponent(PromptList);
        component = fixture.componentInstance;

        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('p-progress-spinner')).toBeTruthy();

        // emit results and complete
        subject.next(mockPrompts);
        subject.complete();

        await fixture.whenStable();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('p-progress-spinner')).toBeNull();

    });
});
