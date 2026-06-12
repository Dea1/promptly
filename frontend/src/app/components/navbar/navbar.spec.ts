import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Navbar } from "./navbar";
import { ActivatedRoute, Router } from "@angular/router";
import { AuthService } from "../../services/auth-service";
import { Subject } from "rxjs";
import { signal } from "@angular/core";

describe('Navbar', () => {

    let component: Navbar;
    let fixture: ComponentFixture<Navbar>;
    let mockAuthService: Partial<AuthService>;
    let mockLogout: jest.Mock;
    let mockRouter: Partial<Router>;
    let logoutSubject: Subject<void>;

    beforeEach(async () => {
        logoutSubject = new Subject<void>();
        mockLogout = jest.fn().mockReturnValue(logoutSubject.asObservable());

        mockAuthService = {
            logout: mockLogout,
            isLoggedIn: jest.fn(),
            currentUser: signal(undefined),
        }

        mockRouter = {
            navigate: jest.fn().mockResolvedValue(true),
        };

        localStorage.clear();

        await TestBed.configureTestingModule({
            imports: [Navbar],
            providers: [
                { provide: AuthService, useValue: mockAuthService },
                { provide: Router, useValue: mockRouter as Router },
                { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => null } } } },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(Navbar);
        component = fixture.componentInstance;
    });

    afterEach(() => {
        localStorage.clear();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize dark mode from localStorage (true)', () => {
        localStorage.setItem('dark-mode', 'true');
        
        const newFixture = TestBed.createComponent(Navbar);
        const newComponent = newFixture.componentInstance;
        
        expect(newComponent.isDark()).toBe(true);
    });

    it('should initialize dark mode from localStorage (false)', () => {
        localStorage.setItem('dark-mode', 'false');
        
        const newFixture = TestBed.createComponent(Navbar);
        const newComponent = newFixture.componentInstance;
        
        expect(newComponent.isDark()).toBe(false);
    });

    it('should toggle dark mode', () => {
        component.isDark.set(false);
        component.toggleDarkMode();
        expect(component.isDark()).toBe(true);
    
        component.toggleDarkMode();
        expect(component.isDark()).toBe(false);
    });

    it('should persist dark mode to localStorage when toggled', async () => {
        component.isDark.set(false);
        component.toggleDarkMode();

        fixture.detectChanges();
    
        expect(localStorage.getItem('dark-mode')).toBe('true');

        component.toggleDarkMode();
        
        fixture.detectChanges();
        
        expect(localStorage.getItem('dark-mode')).toBe('false');
    });

    it('should add dark-mode class to document when dark mode is enabled', (done) => {
        component.isDark.set(false);
        expect(document.documentElement.classList.contains('dark-mode')).toBe(false);

        component.toggleDarkMode();

        setTimeout(() => {
            expect(document.documentElement.classList.contains('dark-mode')).toBe(true);
            done();
        }, 50);
    });

    it('should remove dark-mode class from document when dark mode is disabled', (done) => {
        component.isDark.set(true);
        document.documentElement.classList.add('dark-mode');

        component.toggleDarkMode();

        setTimeout(() => {
            expect(document.documentElement.classList.contains('dark-mode')).toBe(false);
            done();
        }, 50);
    });

     it('should set loggingOut to true when logout starts', () => {
        component.logout();
        expect(component.loggingOut()).toBe(true);
    });

    it('should call authService.logout()', () => {
        component.logout();
        expect(mockLogout).toHaveBeenCalled();
    });

    it('should navigate to / on successful logout', () => {
        component.logout();
        logoutSubject.next();
        logoutSubject.complete();

        expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should set loggingOut to false after logout completes', () => {
        component.logout();
        expect(component.loggingOut()).toBe(true);

        logoutSubject.next();
        logoutSubject.complete();

        expect(component.loggingOut()).toBe(false);
    });

    it('should have correct DARK_MODE_KEY constant', () => {
        expect(component.DARK_MODE_KEY).toBe('dark-mode');
    });
});