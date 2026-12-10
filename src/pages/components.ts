import { Page, Locator, expect } from '@playwright/test';

/**
 * "Enter your number. Our AI recruiter will call you in seconds." form shared by
 * home, /corporate/ and /recruitment-agencies/. A valid number triggers a real
 * OTP / AI-recruiter call — tests must only ever submit invalid input.
 */
export class TryNowForm {
  readonly phoneInput: Locator;
  readonly submitButton: Locator;
  readonly status: Locator;

  constructor(page: Page) {
    this.phoneInput = page.getByRole('textbox', { name: 'Mobile number' });
    this.submitButton = page.getByRole('button', { name: 'Try Now' });
    this.status = page.locator('.lg-status');
  }
}

/** Lightbox used for YouTube story cards (/partner-stories/, /recruitment-agencies/). */
export class VideoLightbox {
  readonly dialog: Locator;
  readonly iframe: Locator;
  readonly closeButton: Locator;

  constructor(page: Page) {
    this.dialog = page.getByRole('dialog', { name: 'Video player' });
    this.iframe = this.dialog.locator('iframe');
    this.closeButton = this.dialog.getByRole('button', { name: 'Close video' });
  }

  /** YouTube video id from a card href like https://www.youtube.com/watch?v=ID. */
  static videoId(href: string): string {
    return new URL(href).searchParams.get('v') ?? '';
  }
}

// Third-party telemetry that fires POSTs on its own; never counted as a form submit.
// Background traffic that isn't a form submission. challenges.cloudflare.com is the
// Turnstile bot check on /contact/: it POSTs its own challenge pings a few seconds
// after load, so on a slow agent they land mid-test (seen in Jenkins).
const TELEMETRY = /google-analytics|googletagmanager|doubleclick|clarity\.ms|facebook|hotjar|cloudflareinsights|posthog|mixpanel|segment|sentry|bat\.bing|linkedin|youtube|cdn-cgi\/rum|challenges\.cloudflare\.com/;

/**
 * Safety net for form tests: aborts every non-GET request and records the ones
 * that are not telemetry. Assert the returned list is empty to prove the form
 * did not submit (and, if validation ever breaks, nothing real gets through).
 */
export async function blockFormSubmissions(page: Page): Promise<string[]> {
  const writes: string[] = [];
  await page.context().route('**/*', route => {
    const req = route.request();
    if (req.method() === 'GET' || req.method() === 'HEAD' || req.method() === 'OPTIONS') return route.continue();
    if (!TELEMETRY.test(req.url())) writes.push(`${req.method()} ${req.url()}`);
    return route.abort();
  });
  return writes;
}

/** Visible stat value/label pairs, e.g. "20 Lakh+" / "workers placed". */
export function statLabel(page: Page, label: string): Locator {
  return page.getByText(label, { exact: true });
}

/** Asserts the page has its own canonical URL, a description and the given JSON-LD @type. */
export async function expectSeoBasics(page: Page, path: string, ldType = 'Organization') {
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${escapeRe(path)}$`));
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /^.{20,}$/s);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.map(s => JSON.parse(s)['@type'])).toContain(ldType);
}

/** External links must open in a new tab without handing over window.opener. */
export async function externalLinkTargets(links: Locator): Promise<string[]> {
  return links.evaluateAll(as =>
    as
      .filter(a => !(a.getAttribute('target') === '_blank' && /noopener/.test(a.getAttribute('rel') ?? '')))
      .map(a => a.getAttribute('href') ?? ''),
  );
}

export function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
