import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthForm } from './auth-form';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth-service';
import { of, throwError } from 'rxjs';

describe('AuthForm', () => {
    let component: AuthForm;
    let fixture: ComponentFixture<AuthForm>;
    let mockMessageService: Partial<MessageService>;
    let mockRouter: Partial<Router>;
    let mockLogin: jest.Mock;
    let mockRegister: jest.Mock;


    beforeEach(async () => {
        mockMessageService = {
            add: jest.fn(),
        };

        mockRouter = {
            navigate: jest.fn().mockReturnValue(true),
        };

        mockLogin = jest.fn();
        mockRegister = jest.fn();

        await TestBed.configureTestingModule({
            imports: [AuthForm],
            providers: [
                { provide: MessageService, useValue: mockMessageService },
                { provide: Router, useValue: mockRouter },
                { provide: AuthService, useValue: {
                    login: mockLogin,
                    register: mockRegister
                }}
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(AuthForm);
        component = fixture.componentInstance;

        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should toggle mode between login and register', () => {
        expect(component.mode()).toBe('login');
        component.toggleMode();
        expect(component.mode()).toBe('register');
        component.toggleMode();
        expect(component.mode()).toBe('login');
    });

    it('should have username required validator', () => {
        const usernameControl = component.authForm.get('username');
        usernameControl?.setValue('');

        expect(usernameControl?.hasError('required')).toBe(true);
    });

    it('should have password required validator', () => {
        const passwordControl = component.authForm.get('password');
        passwordControl?.setValue('');

        expect(passwordControl?.hasError('required')).toBe(true);
    });

    it('should have password minLength validator (8 chars)', () => {
        const passwordControl = component.authForm.get('password');
        passwordControl?.setValue('short');

        expect(passwordControl?.hasError('minlength')).toBe(true);
        
        passwordControl?.setValue('longenough');
        expect(passwordControl?.hasError('minlength')).toBe(false);
    });

    it('should mark form as touched on submit if invalid', () => {
        component.authForm.patchValue({ username: '', password: '' });
        component.submit();

        expect(component.authForm.touched).toBe(true);
    });

    it('should call login and navigate on successful login', (done) => {
        mockLogin.mockReturnValue(of({}));
    
        component.authForm.patchValue({ username: 'user', password: 'password123' });
        component.mode.set('login');
        component.submit();
    
        setTimeout(() => {
            expect(mockLogin).toHaveBeenCalledWith('user', 'password123');
            expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
            done();
        }, 100);
    });

    it('should handle login error and show message', (done) => {
        const mockAuthService = TestBed.inject(AuthService);
        jest.spyOn(mockAuthService, 'login').mockReturnValue(
            throwError(() => new Error('Login failed'))
        );
        
        component.authForm.patchValue({ username: 'user', password: 'password123' });
        component.mode.set('login');
        component.submit();
        
        setTimeout(() => {
            expect(mockMessageService.add).toHaveBeenCalledWith({
            severity: 'error',
            summary: 'Login failed',
            detail: 'Please check your credentials and try again.',
            });
            done();
        }, 100);
    });

    it('should call register and navigate on successful register', (done) => {
        mockRegister.mockReturnValue(of({}));
        
        component.authForm.patchValue({ username: 'newuser', password: 'password123' });
        component.mode.set('register');
        component.submit();
        
        setTimeout(() => {
            expect(mockRegister).toHaveBeenCalledWith('newuser', 'password123');
            expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
            done();
        }, 100);
    });
});
