import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ConsentService } from '../../services/consent.service';
import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  let fixture: ComponentFixture<FooterComponent>;
  let consent: { reopen: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    consent = { reopen: vi.fn() };
    TestBed.configureTestingModule({
      imports: [FooterComponent],
      providers: [
        provideRouter([]),
        { provide: ConsentService, useValue: consent },
      ],
    });
    fixture = TestBed.createComponent(FooterComponent);
    fixture.detectChanges();
  });

  it('shows the current year', () => {
    expect(fixture.nativeElement.textContent).toContain(
      `©${new Date().getFullYear()}`,
    );
  });

  it('links to the privacy policy', () => {
    const link = fixture.nativeElement.querySelector(
      'a[href="/privacy"]',
    ) as HTMLAnchorElement | null;
    expect(link).not.toBeNull();
  });

  it('reopens the cookie question from "Cookie settings"', () => {
    const button = fixture.nativeElement.querySelector(
      '.footer-link-button',
    ) as HTMLButtonElement;

    button.click();

    expect(consent.reopen).toHaveBeenCalled();
  });
});
