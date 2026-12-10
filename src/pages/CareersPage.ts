import { Page, Locator, expect } from '@playwright/test';
import { ROUTES } from '../constants/urls';
import { BasePage } from './BasePage';

/**
 * /careers/ — hero → why Vahan → founder story carousel (6 slides, dot tabs) →
 * journey timeline → values → Open Roles (3 native <select> filters, role cards)
 * → "Join A Team Making Headlines" news carousel → investors → perks → HR mail CTA.
 */
export class CareersPage extends BasePage {
  readonly heroHeading: Locator;
  readonly viewOpenRolesLinks: Locator;
  readonly whyWeExistHeading: Locator;
  readonly slideTabs: Locator;
  readonly slides: Locator;
  readonly journeyHeading: Locator;
  readonly valuesHeading: Locator;
  readonly openRolesHeading: Locator;
  readonly departmentFilter: Locator;
  readonly roleTypeFilter: Locator;
  readonly locationFilter: Locator;
  /** "Apply" links of the role cards currently shown. */
  readonly roleApplyLinks: Locator;
  readonly newsHeading: Locator;
  readonly newsRegion: Locator;
  readonly newsCards: Locator;
  readonly previousStories: Locator;
  readonly nextStories: Locator;
  readonly investorsHeading: Locator;
  readonly perksHeading: Locator;
  readonly hrEmailLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.getByRole('heading', { level: 1, name: 'Help a Billion People Find Work.' });
    this.viewOpenRolesLinks = page.getByRole('link', { name: 'View Open Roles' });
    this.whyWeExistHeading = page.getByRole('heading', { level: 2, name: 'Why We Exist' });
    this.slideTabs = page.getByRole('tablist', { name: 'Choose a slide' }).getByRole('tab');
    this.slides = page.getByRole('group', { name: /^\d+ of \d+$/, includeHidden: true });
    this.journeyHeading = page.getByRole('heading', { level: 2, name: 'The Journey' });
    this.valuesHeading = page.getByRole('heading', { level: 2, name: 'Our Values' });
    this.openRolesHeading = page.getByRole('heading', { level: 2, name: 'Open Roles', exact: true });
    this.departmentFilter = page.getByRole('combobox', { name: 'Filter by department' });
    this.roleTypeFilter = page.getByRole('combobox', { name: 'Filter by role type' });
    this.locationFilter = page.getByRole('combobox', { name: 'Filter by location' });
    this.roleApplyLinks = page.locator('a[href^="/careers/"]').filter({ hasText: /^Apply$/ }).filter({ visible: true });
    this.newsHeading = page.getByRole('heading', { level: 2, name: 'Join A Team Making Headlines' });
    this.newsRegion = page.getByRole('region', { name: 'Vahan in the news' });
    this.newsCards = this.newsRegion.getByRole('link');
    this.previousStories = page.getByRole('button', { name: 'Previous stories' });
    this.nextStories = page.getByRole('button', { name: 'Next stories' });
    this.investorsHeading = page.getByRole('heading', { level: 2, name: 'Our Mission Is Backed By The Best' });
    this.perksHeading = page.getByRole('heading', { level: 2, name: 'Perks & Benefits' });
    this.hrEmailLink = page.getByRole('link', { name: 'hr@vahan.ai' });
  }

  async goto() {
    await this.page.goto(ROUTES.careers, { waitUntil: 'domcontentloaded' });
    await expect(this.heroHeading).toBeVisible({ timeout: 15_000 });
  }

  async visibleRoleHrefs(): Promise<string[]> {
    return this.roleApplyLinks.evaluateAll(as => as.map(a => a.getAttribute('href') ?? ''));
  }

  /** "<Department> <Title> <locations · type> Apply" for each visible role (department comes from its .job-group). */
  async visibleRoleCards(): Promise<string[]> {
    return this.roleApplyLinks.evaluateAll(as =>
      as.map(a => {
        const row = (a.closest('.job-row') as HTMLElement | null)?.innerText ?? '';
        const group = (a.closest('.job-group') as HTMLElement | null)?.innerText ?? '';
        const dept = group.replace(row, '').trim().split('\n')[0] ?? '';
        return `${dept} ${row}`.replace(/\s+/g, ' ').trim();
      }),
    );
  }

  get emptyRolesMessage(): Locator {
    return this.page.locator('.role-empty');
  }

  /** Titles of news cards that sit fully inside the carousel viewport. */
  async newsCardsInView(): Promise<string[]> {
    return this.newsCards.evaluateAll(as => {
      const box = as[0]?.closest('[role=region]')?.getBoundingClientRect();
      if (!box) return [];
      return as
        .filter(a => {
          const r = a.getBoundingClientRect();
          return r.left >= box.left - 2 && r.right <= box.right + 2;
        })
        .map(a => a.querySelector('p')?.textContent?.trim() ?? '');
    });
  }
}

/** /careers/<slug>/ — role description + application form (native, novalidate). */
export class CareerRolePage extends BasePage {
  readonly heading: Locator;
  readonly meta: Locator;
  readonly applyAnchor: Locator;
  readonly form: Locator;
  readonly fields: Record<string, Locator>;
  readonly submitButton: Locator;
  readonly viewAllRolesLink: Locator;
  readonly honeypot: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { level: 1 });
    this.meta = this.heading.locator('xpath=following::p[1]');
    this.applyAnchor = page.getByRole('link', { name: 'Apply for this position' });
    this.form = page.locator('form').filter({ has: page.getByRole('button', { name: 'Submit Application' }) });
    const tb = (name: string | RegExp) => this.form.getByRole('textbox', { name });
    this.fields = {
      firstName: tb('First Name *'),
      lastName: tb('Last Name'),
      email: tb('Email *'),
      phone: tb('Phone *'),
      resume: tb(/Resume link/),
    };
    this.submitButton = page.getByRole('button', { name: 'Submit Application' });
    this.viewAllRolesLink = page.getByRole('link', { name: 'View All Open Roles' });
    this.honeypot = this.form.locator('input[name="website"]');
  }

  /** Names of form controls the browser considers invalid (form uses novalidate + custom JS). */
  async invalidFieldNames(): Promise<string[]> {
    return this.form.evaluate((f: HTMLFormElement) =>
      [...f.querySelectorAll<HTMLInputElement>('input, select, textarea')]
        .filter(i => i.type !== 'hidden' && !i.checkValidity())
        .map(i => i.name),
    );
  }
}
