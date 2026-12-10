import { Page, Locator, expect } from '@playwright/test';
import { ROUTES } from '../constants/urls';
import { BasePage } from './BasePage';

/** /case-studies/ — hero + headline stats → "Browse All Case Studies" grid → Get Started CTA. */
export class CaseStudiesPage extends BasePage {
  readonly heroHeading: Locator;
  readonly exploreAllLink: Locator;
  readonly stats: Record<string, Locator>;
  readonly browseHeading: Locator;
  readonly cards: Locator;
  readonly getStartedLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.getByRole('heading', { level: 1, name: 'The Results India’s Top Corporates Hire Us For' });
    this.exploreAllLink = page.getByRole('link', { name: 'Explore All Stories' });
    const p = (t: string) => page.getByText(t, { exact: true });
    this.stats = {
      efficiency: p('higher recruitment efficiency'),
      costPerHire: p('lower cost per hire'),
      fulfilment: p('average fulfilment time'),
    };
    this.browseHeading = page.getByRole('heading', { level: 2, name: 'Browse All Case Studies' });
    this.cards = page.locator('a[href^="/case-studies/"]:not([href="/case-studies/"])').filter({ hasText: 'Read the case study' });
    this.getStartedLink = page.getByRole('link', { name: 'Get Started' });
  }

  async goto() {
    await this.page.goto(ROUTES.caseStudies, { waitUntil: 'domcontentloaded' });
    await expect(this.heroHeading).toBeVisible({ timeout: 15_000 });
  }

  async cardHrefs(): Promise<string[]> {
    return this.cards.evaluateAll(as => as.map(a => a.getAttribute('href') ?? ''));
  }
}

/** /case-studies/<slug>/ — hero + outcome stats → overview/snapshot → article → testimonial → related cards. */
export class CaseStudyPage extends BasePage {
  readonly heading: Locator;
  readonly contactUsLink: Locator;
  readonly companyOverview: Locator;
  readonly storySnapshot: Locator;
  readonly article: Locator;
  readonly articleHeadings: Locator;
  readonly relatedCards: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { level: 1 });
    this.contactUsLink = page.locator('a[href="/contact/"]:not(header a):not(footer a)').first();
    this.companyOverview = page.getByText('Company Overview', { exact: true });
    this.storySnapshot = page.getByText('Story Snapshot', { exact: true });
    this.article = page.getByRole('article');
    this.articleHeadings = this.article.getByRole('heading', { level: 2 });
    this.relatedCards = page.locator('a[href^="/case-studies/"]:not([href="/case-studies/"])').filter({ hasText: 'Read the case study' });
  }
}
