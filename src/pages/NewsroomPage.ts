import { Page, Locator, expect } from '@playwright/test';
import { ROUTES } from '../constants/urls';
import { BasePage } from './BasePage';

/**
 * /newsroom/ — hero + "Featured In" logos → "In the press" external article cards
 * → "Press releases" list (client-side pagination) → media inquiries email.
 */
export class NewsroomPage extends BasePage {
  readonly heroHeading: Locator;
  readonly featuredInLogos: Locator;
  readonly pressHeading: Locator;
  /** Article cards: link text ends with "Read". */
  readonly pressCards: Locator;
  readonly releasesHeading: Locator;
  readonly releasesPager: Locator;
  readonly previousPage: Locator;
  readonly nextPage: Locator;
  readonly currentPage: Locator;
  readonly mediaEmailLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.getByRole('heading', { level: 1, name: 'Vahan’s Newsroom' });
    this.featuredInLogos = page.getByText('Featured In', { exact: true }).locator('xpath=following::img');
    this.pressHeading = page.getByRole('heading', { level: 2, name: 'In the press' });
    this.pressCards = page.getByRole('link', { name: / Read$/ });
    this.releasesHeading = page.getByRole('heading', { level: 2, name: 'Press releases' });
    this.releasesPager = page.getByRole('navigation', { name: 'Press release pages' });
    this.previousPage = this.releasesPager.getByRole('button', { name: 'Previous page' });
    this.nextPage = this.releasesPager.getByRole('button', { name: 'Next page' });
    this.currentPage = this.releasesPager.locator('[aria-current]');
    this.mediaEmailLink = page.getByRole('link', { name: 'info@vahan.ai' }).filter({ visible: true }).first();
  }

  async goto() {
    await this.page.goto(ROUTES.newsroom, { waitUntil: 'domcontentloaded' });
    await expect(this.heroHeading).toBeVisible({ timeout: 15_000 });
  }

  /** Titles of the press releases visible on the current page. */
  async visibleReleaseTitles(): Promise<string[]> {
    return this.page.getByText('Read on', { exact: true }).filter({ visible: true }).evaluateAll(els =>
      els.map(el => {
        // "Read on" sits in .nr-release-links; climb to the release card holding the date + title paragraphs.
        let card: Element | null = el.parentElement;
        while (card && card.querySelectorAll('p').length < 2) card = card.parentElement;
        const ps = [...(card?.querySelectorAll('p') ?? [])].map(p => p.textContent?.trim() ?? '');
        return ps[1] ?? '';
      }),
    );
  }

  /** Publication date line of each press card ("Aug 2026", "2025", …). */
  async pressDates(): Promise<string[]> {
    return this.pressCards.evaluateAll(as => as.map(a => [...a.querySelectorAll('p')].pop()?.textContent?.trim() ?? ''));
  }
}
