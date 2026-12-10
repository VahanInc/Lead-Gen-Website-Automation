import { Page, Locator, expect } from '@playwright/test';
import { ROUTES } from '../constants/urls';
import { BasePage } from './BasePage';
import { VideoLightbox } from './components';

/**
 * /partner-stories/ ("Recruitment Agency Stories") — featured video + grid of
 * YouTube stories. Cards are links to youtube.com (target=_blank) but a click is
 * intercepted and plays the video in an in-page lightbox (youtube-nocookie embed).
 */
export class PartnerStoriesPage extends BasePage {
  readonly heroHeading: Locator;
  readonly storyCards: Locator;
  readonly becomePartnerLink: Locator;
  readonly lightbox: VideoLightbox;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.getByRole('heading', { level: 1, name: /They Built Their Recruitment Businesses/ });
    this.storyCards = page.locator('a[href*="youtube.com/watch"]');
    this.becomePartnerLink = page.getByRole('link', { name: 'Become a Recruitment Agency Partner' });
    this.lightbox = new VideoLightbox(page);
  }

  async goto() {
    await this.page.goto(ROUTES.partnerStories, { waitUntil: 'domcontentloaded' });
    await expect(this.heroHeading).toBeVisible({ timeout: 15_000 });
  }
}
