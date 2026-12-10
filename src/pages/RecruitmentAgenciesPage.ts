import { Page, Locator, expect } from '@playwright/test';
import { ROUTES } from '../constants/urls';
import { BasePage } from './BasePage';
import { TryNowForm, VideoLightbox } from './components';

export const PARTNER_SIGNUP_URL = 'https://mitra-leader.vahan.co/signup';

/**
 * /recruitment-agencies/ — agency partner landing page.
 * Hero + Try Now → logos → stats → "Platform capabilities" tabs (each swaps
 * the product screenshot) → benefits → partner story videos
 * (open in a lightbox) → cross-links → partner sign-up CTA.
 */
export class RecruitmentAgenciesPage extends BasePage {
  readonly heroHeading: Locator;
  readonly tryNow: TryNowForm;
  readonly stats: Record<string, Locator>;
  readonly platformHeading: Locator;
  readonly capabilityTablist: Locator;
  readonly capabilityTabs: Locator;
  readonly benefitsHeading: Locator;
  readonly benefits: Record<string, Locator>;
  readonly getStartedLinks: Locator;
  readonly storiesHeading: Locator;
  readonly storyVideos: Locator;
  readonly watchMoreStoriesLink: Locator;
  readonly corporatesCard: Locator;
  readonly jobSeekersCard: Locator;
  readonly becomePartnerLink: Locator;
  readonly lightbox: VideoLightbox;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.getByRole('heading', { level: 1, name: /Build Your Recruitment Business/ });
    this.tryNow = new TryNowForm(page);
    const p = (t: string) => page.getByText(t, { exact: true });
    this.stats = {
      earnings: p('higher earnings with our tech'),
      topAgencies: p('a month for top recruitment agencies'),
      payout: p('payout cycle'),
      leads: p('leads daily'),
    };
    this.platformHeading = page.getByRole('heading', { level: 2, name: /One platform to run your entire recruitment business/ });
    this.capabilityTablist = page.getByRole('tablist', { name: 'Platform capabilities' });
    this.capabilityTabs = this.capabilityTablist.getByRole('tab');
    this.benefitsHeading = page.getByRole('heading', { level: 2, name: /Everything you need to run and grow/ });
    this.benefits = {
      higherEarnings: p('30% Higher Earnings'),
      teamMultiplied: p('Your Team, Multiplied by AI'),
      noLeadGoesCold: p('No Lead Goes Cold'),
      microLoans: p('Micro-Loans to Grow Your Business'),
    };
    this.getStartedLinks = page.getByRole('link', { name: 'Get Started' });
    this.storiesHeading = page.getByRole('heading', { level: 2, name: /Meet the recruitment agencies/ });
    this.storyVideos = page.locator('a[href*="youtube.com/watch"]');
    this.watchMoreStoriesLink = page.getByRole('link', { name: 'Watch More Stories' });
    this.corporatesCard = page.getByRole('link', { name: /^For Corporates Hire blue-collar/ });
    this.jobSeekersCard = page.getByRole('link', { name: /^For Job-seekers Find real work/ });
    this.becomePartnerLink = page.getByRole('link', { name: 'Become a Recruitment Agency Partner' });
    this.lightbox = new VideoLightbox(page);
  }

  async goto() {
    await this.page.goto(ROUTES.recruitmentAgencies, { waitUntil: 'domcontentloaded' });
    await expect(this.heroHeading).toBeVisible({ timeout: 15_000 });
  }

  /** File name of the product screenshot in .plat-visual, swapped when a capability tab is selected. */
  async capabilityScreenshot(): Promise<string> {
    return this.page.locator('.plat-visual img').first().evaluate((i: HTMLImageElement) =>
      (i.currentSrc || i.src).split('?')[0].split('/').pop() ?? '',
    );
  }
}
