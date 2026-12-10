import { Page, Locator, expect } from '@playwright/test';
import { ROUTES } from '../constants/urls';
import { BasePage } from './BasePage';

/**
 * /contact/ — employer lead form. Cloudflare Turnstile blocks automated submits,
 * and a real submit would create a sales lead, so tests only cover client-side
 * behaviour and always run behind blockFormSubmissions().
 */
export class ContactPage extends BasePage {
  readonly heroHeading: Locator;
  readonly stats: Record<string, Locator>;
  readonly form: Locator;
  readonly nameInput: Locator;
  readonly companyInput: Locator;
  readonly phoneInput: Locator;
  readonly workforceInput: Locator;
  readonly increaseWorkforce: Locator;
  readonly decreaseWorkforce: Locator;
  /** Custom dropdown: .dropdown-selected shows the choice, a hidden input carries it. */
  readonly industryTrigger: Locator;
  readonly industryOptions: Locator;
  readonly industryValue: Locator;
  readonly honeypot: Locator;
  readonly privacyNote: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;
  /** Inline note under the form (.form-note.is-error) — e.g. the 10-digit phone message. */
  readonly formError: Locator;
  readonly employersHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.getByRole('heading', { level: 1, name: /Your Blue-Collar Workforce Is One Conversation Away/ });
    const p = (t: string) => page.getByText(t, { exact: true });
    this.stats = { workersPlaced: p('workers placed'), cities: p('cities'), network: p('worker network') };
    this.form = page.locator('form').filter({ has: page.locator('input[name="employer-rep-name"]') });
    this.nameInput = this.form.getByPlaceholder('Your Name');
    this.companyInput = this.form.getByPlaceholder('Company Name');
    this.phoneInput = this.form.getByPlaceholder('Contact No.');
    this.workforceInput = this.form.getByRole('spinbutton');
    this.increaseWorkforce = this.form.getByRole('button', { name: 'Increase size of workforce' });
    this.decreaseWorkforce = this.form.getByRole('button', { name: 'Decrease size of workforce' });
    this.industryTrigger = this.form.locator('.dropdown-selected');
    this.industryOptions = this.form.locator('.dropdown-item');
    this.industryValue = this.form.locator('input[name="industry"]');
    this.honeypot = this.form.locator('input[name="website"]');
    this.privacyNote = page.getByText(/kept private to our Sales team only/);
    this.submitButton = this.form.getByRole('button', { name: 'Contact Us' });
    this.errorMessage = page.getByText('Please fill all fields correctly.');
    this.formError = page.locator('.form-note.is-error');
    this.employersHeading = page.getByRole('heading', { level: 2, name: 'India’s Top Employers Hire With Vahan' });
  }

  async goto() {
    await this.page.goto(ROUTES.contact, { waitUntil: 'domcontentloaded' });
    await expect(this.heroHeading).toBeVisible({ timeout: 15_000 });
  }

  async selectIndustry(name: string) {
    await this.industryTrigger.click();
    await this.industryOptions.filter({ hasText: new RegExp(`^${name}$`) }).click();
  }

  async invalidFieldNames(): Promise<string[]> {
    return this.form.evaluate((f: HTMLFormElement) =>
      [...f.querySelectorAll<HTMLInputElement>('input')]
        .filter(i => i.type !== 'hidden' && !i.checkValidity())
        .map(i => i.name),
    );
  }
}
