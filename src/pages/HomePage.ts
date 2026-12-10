import { Page, Locator } from '@playwright/test';
import { ROUTES } from '../constants/urls';
import { BasePage } from './BasePage';
import { TryNowForm } from './components';

/**
 * vahan.ai home (employer-facing). The hero "Try Now" form triggers a real OTP /
 * AI-recruiter call, so tests only exercise client-side validation and never
 * submit a valid number.
 */
export class HomePage extends BasePage {
  readonly heroHeading: Locator;
  readonly tryNow: TryNowForm;
  readonly phoneInput: Locator;
  readonly tryNowButton: Locator;
  readonly formStatus: Locator;
  readonly stats: Record<string, Locator>;
  readonly clientLogos: Locator;
  readonly audienceHeading: Locator;
  readonly audienceTabs: Record<'corporates' | 'agencies' | 'jobSeekers', Locator>;
  /** CTA inside the active audience panel, keyed like audienceTabs. Hidden panels keep theirs in the DOM. */
  readonly audienceCtas: Record<'corporates' | 'agencies' | 'jobSeekers', Locator>;
  readonly headlinesHeading: Locator;
  readonly headlineLinks: Locator;
  readonly caseStudiesHeading: Locator;
  readonly caseStudyLinks: Locator;
  readonly bottomContactCta: Locator;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.getByRole('heading', { level: 1 });
    this.tryNow = new TryNowForm(page);
    this.phoneInput = this.tryNow.phoneInput;
    this.tryNowButton = this.tryNow.submitButton;
    this.formStatus = this.tryNow.status;
    this.stats = {
      workersPlaced: page.getByText('workers placed', { exact: true }),
      cities: page.getByText('cities', { exact: true }),
      network: page.getByText('workers in our network', { exact: true }),
      efficiency: page.getByText('higher recruitment efficiency', { exact: true }),
    };
    this.clientLogos = page.locator('img[alt="Zepto"], img[alt="Flipkart"], img[alt="Swiggy"], img[alt="Zomato"]');
    this.audienceHeading = page.getByRole('heading', { level: 2, name: /One AI Engine/ });
    // Rendered as plain divs (no tab role) — see the accessibility findings.
    this.audienceTabs = {
      corporates: page.locator('.tab-label', { hasText: 'For Corporates' }),
      agencies: page.locator('.tab-label', { hasText: 'For Recruitment Agencies' }),
      jobSeekers: page.locator('.tab-label', { hasText: 'For Job-seekers' }),
    };
    const main = page.locator('.p-home');
    this.audienceCtas = {
      corporates: main.getByRole('link', { name: 'Talk To Our Hiring Team' }).filter({ visible: true }),
      agencies: main.locator('a[href="/recruitment-agencies/"]:not(header a):not(footer a)').filter({ visible: true }),
      jobSeekers: main.getByRole('link', { name: 'Find Jobs Near You' }).filter({ visible: true }),
    };
    this.headlinesHeading = page.getByRole('heading', { level: 2, name: 'Making Headlines Across India' });
    this.headlineLinks = page.locator('a[href^="http"]').filter({ hasText: /\| /});
    this.caseStudiesHeading = page.getByRole('heading', { level: 2, name: /Case Studies And Testimonials/ });
    this.caseStudyLinks = page.getByRole('link', { name: 'Read the case study' });
    this.bottomContactCta = page.locator('a[href="/contact/"]:not(header a):not(footer a)');
  }

  async goto() {
    await this.page.goto(ROUTES.home, { waitUntil: 'domcontentloaded' });
    await this.heroHeading.waitFor({ timeout: 15_000 });
  }
}
