import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SeoService } from '../../services/seo.service';
import { PrivacyPolicyComponent } from './privacy-policy.component';

describe('PrivacyPolicyComponent', () => {
  let fixture: ComponentFixture<PrivacyPolicyComponent>;
  let seoService: { updateMetaTags: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    seoService = { updateMetaTags: vi.fn() };
    TestBed.configureTestingModule({
      imports: [PrivacyPolicyComponent],
      providers: [
        provideRouter([]),
        { provide: SeoService, useValue: seoService },
      ],
    });
    fixture = TestBed.createComponent(PrivacyPolicyComponent);
    fixture.detectChanges();
  });

  it('sets the page meta tags on init', () => {
    expect(seoService.updateMetaTags).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/privacy' }),
    );
  });

  it('has a main landmark for the skip link, and a single h1', () => {
    const main = fixture.nativeElement.querySelector('main#main-content');
    expect(main).not.toBeNull();
    expect(fixture.nativeElement.querySelectorAll('h1').length).toBe(1);
  });

  it('names the analytics cookies and how to change the answer', () => {
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('_ga');
    expect(text).toContain('Cookie settings');
  });
});
