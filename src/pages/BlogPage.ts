import { Page, Locator, expect } from '@playwright/test';
import { ROUTES } from '../constants/urls';
import { BasePage } from './BasePage';

/**
 * /blog/ — featured post (h2) + post cards (h3) + title search combobox
 * (typeahead listbox, Enter opens the highlighted post) + "Find Jobs" CTA.
 */
export class BlogPage extends BasePage {
  readonly heroHeading: Locator;
  readonly postCards: Locator;
  readonly searchBox: Locator;
  readonly searchResults: Locator;
  readonly noResults: Locator;
  readonly findJobsLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.getByRole('heading', { level: 1, name: 'Delivery Job Tips & Insights' });
    this.postCards = page.locator('a[href^="/blog/"]:not([href="/blog/"])').filter({ has: page.getByRole('heading') });
    this.searchBox = page.getByRole('combobox', { name: 'Search blog posts by title' });
    this.searchResults = page.getByRole('listbox').getByRole('option');
    this.noResults = page.getByText('No posts match that title.');
    this.findJobsLink = page.getByRole('link', { name: 'Find Jobs', exact: true });
  }

  async goto() {
    await this.page.goto(ROUTES.blog, { waitUntil: 'domcontentloaded' });
    await expect(this.heroHeading).toBeVisible({ timeout: 15_000 });
  }

  async postTitlesAndHrefs(): Promise<{ title: string; href: string }[]> {
    return this.postCards.evaluateAll(as =>
      as.map(a => ({
        title: a.querySelector('h2, h3')?.textContent?.trim() ?? '',
        href: a.getAttribute('href') ?? '',
      })),
    );
  }
}

/** /blog/<slug>/ */
export class BlogPostPage extends BasePage {
  readonly heading: Locator;
  readonly breadcrumb: Locator;
  readonly tableOfContents: Locator;
  readonly tocLinks: Locator;
  readonly body: Locator;
  readonly relatedHeading: Locator;
  readonly relatedPosts: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { level: 1 });
    this.breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
    this.tableOfContents = page.getByRole('navigation').filter({ hasText: 'Table of Contents' });
    this.tocLinks = this.tableOfContents.locator('a[href^="#"]');
    this.body = page.locator('article, main').first();
    this.relatedHeading = page.getByRole('heading', { level: 2, name: 'Related Blogs' });
    this.relatedPosts = page.locator('a[href^="/blog/"]:not([href="/blog/"])').filter({ has: page.getByRole('heading', { level: 3 }) });
  }
}
