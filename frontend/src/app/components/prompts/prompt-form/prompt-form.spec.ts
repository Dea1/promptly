import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { PromptForm } from './prompt-form';
import { MessageService } from 'primeng/api';
import { PromptService } from '../../../services/prompt-service';
import { CategoryService } from '../../../services/category-service';
import { ActivatedRoute, Router } from '@angular/router';
import { Prompt } from '../../../models/prompt.model';

describe('PromptForm', () => {
  let component: PromptForm;
  let fixture: ComponentFixture<PromptForm>;
  let mockPromptService: Partial<PromptService>;
  let mockCategoryService: Partial<CategoryService>;
  let mockMessageService: Partial<MessageService>;
  let mockRouter: Partial<Router>;

  beforeEach(async () => {
    mockPromptService = {
      createPrompt: jest.fn().mockReturnValue(of({} as any)),
      updatePrompt: jest.fn().mockReturnValue(of({} as any)),
      deletePrompt: jest.fn().mockReturnValue(of(void 0)),
      getPrompt: jest.fn().mockReturnValue(of({
        id: 1,
        title: 'Loaded title',
        content: 'Loaded content',
        category: { id: 1, name: 'Category' },
        author: { id: 1, username: 'Anna' },
        score: 0,
        userVote: null,
        createdAt: new Date().toISOString(),
      } as Prompt)),
    };

    mockCategoryService = {
      getCategories: jest.fn().mockReturnValue(of([])),
    };

    mockMessageService = {
      add: jest.fn(),
    };

    mockRouter = {
      navigate: jest.fn().mockResolvedValue(true),
    };

    await TestBed.configureTestingModule({
      imports: [PromptForm],
      providers: [
        { provide: PromptService, useValue: mockPromptService },
        { provide: CategoryService, useValue: mockCategoryService },
        { provide: MessageService, useValue: mockMessageService as MessageService },
        { provide: Router, useValue: mockRouter as Router },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => null } } } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PromptForm);
    component = fixture.componentInstance;

    fixture.detectChanges();

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(mockCategoryService.getCategories).toHaveBeenCalled();
  });

  it('should not submit when form is invalid', () => {
    component['submit']();

    expect(mockPromptService.createPrompt).not.toHaveBeenCalled();
    expect(mockPromptService.updatePrompt).not.toHaveBeenCalled();
  });

  it('should create a prompt when form is valid and promptId is unset', () => {
    component['form'].setValue({
      title: 'New prompt',
      content: 'Prompt content',
      categoryId: 1,
    });

    component['submit']();

    expect(mockPromptService.createPrompt).toHaveBeenCalledWith({
      title: 'New prompt',
      content: 'Prompt content',
      categoryId: 1,
    });
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
    expect(mockMessageService.add).toHaveBeenCalledWith(
      expect.objectContaining({ summary: 'Prompt created successfully' }),
    );
  });

  it('should update a prompt when promptId is set', () => {
    fixture.componentRef.setInput('promptId', 1);
    component['form'].setValue({
      title: 'Updated prompt',
      content: 'Updated content',
      categoryId: 1,
    });

    component['submit']();

    expect(mockPromptService.updatePrompt).toHaveBeenCalledWith(1, {
      title: 'Updated prompt',
      content: 'Updated content',
      categoryId: 1,
    });
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
    expect(mockMessageService.add).toHaveBeenCalledWith(
      expect.objectContaining({ summary: 'Prompt updated successfully' }),
    );
  });

  it('should delete a prompt when promptId is set', () => {
    fixture.componentRef.setInput('promptId', 1);

    component['deletePrompt']();

    expect(mockPromptService.deletePrompt).toHaveBeenCalledWith(1);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
    expect(mockMessageService.add).toHaveBeenCalledWith(
      expect.objectContaining({ summary: 'Prompt deleted successfully' }),
    );
  });
});
