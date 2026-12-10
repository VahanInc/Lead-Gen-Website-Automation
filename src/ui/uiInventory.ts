import { APIRequestContext, Locator, Page, expect, test } from '@playwright/test';

/**
 * Element-by-element UI inventories.
 *
 * Each page is described as an ordered list of sections, and each section as a
 * list of elements (heading, text, link, button, image, field, card list…).
 * runUiSuite() turns that into one test per section; every element is its own
 * test.step with a soft assertion, so a single run reports *every* missing or
 * changed element in the section instead of stopping at the first.
 *
 * Copy is checked verbatim on purpose: a changed headline, button label or link
 * target is a UI regression someone should look at. Content that grows over
 * time (press articles, blog posts, open roles, videos) is checked as a card
 * list instead: every card must have its parts, without pinning the titles.
 */

type Text = string | RegExp;

export type UiElement =
  | { kind: 'heading'; level: 1 | 2 | 3; text: Text }
  | { kind: 'text'; text: Text }
  | { kind: 'link'; href: string; name?: Text; newTab?: boolean; nth?: number }
  | { kind: 'button'; name: Text; role?: 'button' | 'tab'; state?: 'enabled' | 'disabled' | 'any' }
  | { kind: 'image'; src: string; alt?: string }
  | { kind: 'field'; name: string; type: string; placeholder?: string; label?: Text; required?: boolean }
  | { kind: 'select'; label: string; options: string[] }
  | { kind: 'reveal'; trigger: Locate; shows: Text[]; label: string }
  | { kind: 'cards'; label: string; selector: string; min: number; parts: CardParts }
  | { kind: 'css'; label: string; selector: string; min: number; text?: RegExp };

/** Lazily-resolved locator, for elements that need a CSS hook (e.g. tab labels). */
type Locate = (page: Page) => Locator;

export interface CardParts {
  /** Card title — CSS inside the card, or 'self' for the card's own text. */
  title?: string;
  /** Card must contain at least one loaded image. */
  image?: boolean;
  /** Every card's href must match. Use 'self' cards (the card is the <a>) or a nested link. */
  href?: RegExp;
  /** Card opens in a new tab with rel=noopener. */
  newTab?: boolean;
  /** Extra text parts: CSS inside the card → pattern its text must match. */
  text?: Record<string, RegExp>;
}

export interface UiSection {
  name: string;
  /** CSS root to search in (e.g. 'header.nav'). Default: the page body, excluding header/footer links. */
  scope?: string;
  elements: UiElement[];
}

export interface UiInventory {
  /** Suite title, e.g. 'Home page (/)'. */
  title: string;
  /** Fixed path, or resolved per test (detail templates pick a live slug). */
  path: string | ((request: APIRequestContext) => Promise<string>);
  /** Visible h1/h2 texts in on-screen order. */
  headingOrder?: Text[];
  sections: UiSection[];
}

// ── builders ─────────────────────────────────────────────────────────────────

export const ui = {
  h1: (text: Text): UiElement => ({ kind: 'heading', level: 1, text }),
  h2: (text: Text): UiElement => ({ kind: 'heading', level: 2, text }),
  h3: (text: Text): UiElement => ({ kind: 'heading', level: 3, text }),
  text: (text: Text): UiElement => ({ kind: 'text', text }),
  texts: (...texts: Text[]): UiElement[] => texts.map(text => ({ kind: 'text', text })),
  link: (name: Text | undefined, href: string, opts: { newTab?: boolean; nth?: number } = {}): UiElement =>
    ({ kind: 'link', name, href, ...opts }),
  /** state: 'disabled' for e.g. "Previous" on the first page; 'any' when it depends on viewport width. */
  button: (name: Text, state: 'enabled' | 'disabled' | 'any' = 'enabled'): UiElement => ({ kind: 'button', name, state }),
  tab: (name: Text): UiElement => ({ kind: 'button', name, role: 'tab' }),
  image: (src: string, alt?: string): UiElement => ({ kind: 'image', src, alt }),
  images: (...srcs: string[]): UiElement[] => srcs.map(src => ({ kind: 'image', src })),
  /** Logos: [src fragment, alt] pairs. */
  logos: (...logos: [string, string][]): UiElement[] => logos.map(([src, alt]) => ({ kind: 'image', src, alt })),
  field: (f: Omit<Extract<UiElement, { kind: 'field' }>, 'kind'>): UiElement => ({ kind: 'field', ...f }),
  select: (label: string, options: string[]): UiElement => ({ kind: 'select', label, options }),
  /** Click `trigger`, then each of `shows` must be visible (tabs, accordions, carousels). */
  reveal: (label: string, trigger: Locate, ...shows: Text[]): UiElement => ({ kind: 'reveal', label, trigger, shows }),
  cards: (label: string, selector: string, min: number, parts: CardParts): UiElement =>
    ({ kind: 'cards', label, selector, min, parts }),
  /** Element found by a CSS hook, for parts with no stable copy (letter-spaced eyebrows, article bodies). */
  css: (label: string, selector: string, opts: { min?: number; text?: RegExp } = {}): UiElement =>
    ({ kind: 'css', label, selector, min: opts.min ?? 1, text: opts.text }),
  /** Stat tiles: [number, label] pairs. */
  stats: (...pairs: [string, string][]): UiElement[] => pairs.flatMap(([n, l]) => [ui.text(n), ui.text(l)]),
  /** Feature/benefit cards: [name, description] pairs. */
  features: (...pairs: [string, Text][]): UiElement[] => pairs.flatMap(([n, d]) => [ui.text(n), ui.text(d)]),
};

/** Shared blocks that repeat across pages. */
export const blocks = {
  /** Scrolling client-logo strip under the hero on home/corporate/agencies/case studies. */
  clientLogos: ui.logos(
    ['zepto.svg', 'Zepto'], ['flipkart.svg', 'Flipkart'], ['rapido.svg', 'Rapido'], ['blinkit.svg', 'Blinkit'],
    ['zomato.svg', 'Zomato'], ['swiggy.svg', 'Swiggy'], ['uber.svg', 'Uber'], ['amazon.svg', 'Amazon'],
  ),
  tryNow: (note: string): UiElement[] => [
    ui.field({ name: 'phone', type: 'tel', placeholder: 'Your mobile number', label: 'Mobile number' }),
    ui.button('Try Now'),
    ui.text(note),
  ],
  companyStats: ui.stats(
    ['20 Lakh+', 'workers placed'], ['900+', 'cities'], ['5 Crore+', 'workers in our network'], ['25%', 'higher recruitment efficiency'],
  ),
  values: ui.features(
    ['User Obsession', 'True value is unlocked when we begin with the user’s needs.'],
    ['Compassion', 'Caring deeply for others.'],
    ['Being a Team Player', 'Talent wins games, but teamwork wins championships.'],
    ['Ownership', 'Nothing is someone else’s problem.'],
    ['Discomfort & Continuous Learning', 'Growth only happens outside one’s comfort zone.'],
    ['Perseverance', 'Impatience for actions but patience for results.'],
    ['Integrity & Honesty', 'Do the right thing. Period.'],
    ['Thinking Big', 'The scale of our ambitions should make us uncomfortable.'],
  ),
  backers: ui.logos(
    ['airtel-logo', 'airtel'], ['gaingels-logo', 'Gaingels'], ['founders-fund-logo', 'Founders Fund'],
    ['khosla-logo', 'khosla ventures'], ['combinator-logo', 'Y Combinator'],
  ),
};

// ── runner ───────────────────────────────────────────────────────────────────

const STEP_TIMEOUT = 4_000;

function show(t: Text | undefined): string {
  return t === undefined ? '' : typeof t === 'string' ? `"${t}"` : String(t);
}

function describe(el: UiElement): string {
  switch (el.kind) {
    case 'heading': return `h${el.level} ${show(el.text)}`;
    case 'text': return `text ${show(el.text)}`;
    case 'link': return `link ${el.name ? show(el.name) + ' ' : ''}→ ${el.href}${el.nth ? ` (#${el.nth + 1})` : ''}`;
    case 'button': return `${el.role ?? 'button'} ${show(el.name)}${el.state === 'disabled' ? ' (disabled)' : ''}`;
    case 'image': return `image ${el.src}${el.alt ? ` (alt "${el.alt}")` : ''}`;
    case 'field': return `field ${el.name} (${el.type})`;
    case 'select': return `select "${el.label}"`;
    case 'reveal': return `reveal: ${el.label}`;
    case 'cards': return `cards: ${el.label} (≥${el.min})`;
    case 'css': return `${el.label}${el.min > 1 ? ` (≥${el.min})` : ''}`;
  }
}

/**
 * Strings match the whole element text, ignoring case and spacing: headings use
 * CSS text-transform, so the DOM says "Our values" while the page shows "Our Values".
 */
function matcher(t: Text, whole = true): RegExp {
  if (t instanceof RegExp) return t;
  const body = t.trim().split(/\s+/).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*');
  return new RegExp(whole ? `^\\s*${body}\\s*$` : body, 'i');
}

type Root = Page | Locator;

/** Page-body links only (unless scoped): the header and footer menus repeat most targets. */
const linksTo = (root: Root, href: string, scoped: boolean) =>
  root.locator(scoped ? `a[href="${href}"]` : `a[href="${href}"]:not(header a):not(footer a)`).filter({ visible: true });

/** First rendered match; carousels and marquees keep hidden copies in the DOM. */
const visible = (l: Locator) => l.filter({ visible: true }).first();

/** Polls fn until ok(value) or timeout, returning the last value (for soft assertions). */
async function settle<T>(fn: () => Promise<T>, ok: (v: T) => boolean, timeout = STEP_TIMEOUT): Promise<T> {
  const end = Date.now() + timeout;
  let v = await fn();
  while (!ok(v) && Date.now() < end) {
    await new Promise(r => setTimeout(r, 250));
    v = await fn();
  }
  return v;
}

async function expectLoaded(img: Locator, what: string) {
  // Missing images are already reported by the visibility check; don't wait on them again.
  if ((await img.count()) === 0) return;
  await img.scrollIntoViewIfNeeded({ timeout: STEP_TIMEOUT }).catch(() => {});
  const loaded = await settle(
    () => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0, undefined, { timeout: STEP_TIMEOUT }).catch(() => false),
    v => v,
    8_000,
  );
  expect.soft(loaded, `${what} should load`).toBe(true);
}

async function checkElement(page: Page, root: Root, el: UiElement) {
  const opts = { timeout: STEP_TIMEOUT };
  const scoped = root !== page;
  switch (el.kind) {
    case 'heading': {
      const h = visible(root.getByRole('heading', { level: el.level, name: matcher(el.text) }));
      await expect.soft(h, describe(el)).toBeVisible(opts);
      return;
    }
    case 'text': {
      const t = visible(root.getByText(matcher(el.text)));
      await expect.soft(t, describe(el)).toBeVisible(opts);
      return;
    }
    case 'link': {
      // Same target can sit behind different labels ("Get Started" and "Become a Partner"), so match both.
      const links = linksTo(root, el.href, scoped);
      const a = (el.name ? links.filter({ hasText: matcher(el.name, false) }) : links).nth(el.nth ?? 0);
      await expect.soft(a, describe(el)).toBeVisible(opts);
      if (el.newTab) {
        await expect.soft(a, `${describe(el)} opens in a new tab`).toHaveAttribute('target', '_blank', opts);
        await expect.soft(a, `${describe(el)} has rel=noopener`).toHaveAttribute('rel', /noopener/, opts);
      }
      return;
    }
    case 'button': {
      const b = visible(root.getByRole(el.role ?? 'button', { name: matcher(el.name) }));
      await expect.soft(b, describe(el)).toBeVisible(opts);
      if (el.state === 'disabled') await expect.soft(b, `${describe(el)} is disabled`).toBeDisabled(opts);
      else if (el.state !== 'any') await expect.soft(b, `${describe(el)} is enabled`).toBeEnabled(opts);
      return;
    }
    case 'image': {
      const img = visible(root.locator(`img[src*="${el.src}"]${el.alt ? `[alt="${el.alt}"]` : ''}`));
      await expect.soft(img, describe(el)).toBeVisible(opts);
      await expectLoaded(img, describe(el));
      return;
    }
    case 'field': {
      const f = visible(root.locator(`[name="${el.name}"]`));
      await expect.soft(f, describe(el)).toBeVisible(opts);
      await expect.soft(f, `${describe(el)} type`).toHaveAttribute('type', el.type, opts);
      await expect.soft(f, `${describe(el)} is editable`).toBeEditable(opts);
      if (el.placeholder) await expect.soft(f, `${describe(el)} placeholder`).toHaveAttribute('placeholder', el.placeholder, opts);
      if (el.label) await expect.soft(f, `${describe(el)} label`).toHaveAccessibleName(el.label, opts);
      if (el.required !== undefined) {
        const req = await f.evaluate((i: HTMLInputElement) => i.required, undefined, { timeout: STEP_TIMEOUT }).catch(() => undefined);
        expect.soft(req, `${describe(el)} required=${el.required}`).toBe(el.required);
      }
      return;
    }
    case 'select': {
      const s = visible(root.getByRole('combobox', { name: el.label, exact: true }));
      await expect.soft(s, describe(el)).toBeVisible(opts);
      const options = await s.locator('option').allTextContents().catch(() => [] as string[]);
      expect.soft(options.map(o => o.trim()), `${describe(el)} options`).toEqual(expect.arrayContaining(el.options));
      return;
    }
    case 'reveal': {
      await el.trigger(page).click(opts).catch(e => expect.soft(null, `${el.label}: trigger clickable — ${e.message}`).not.toBeNull());
      for (const t of el.shows) {
        await expect.soft(visible(page.getByText(matcher(t))), `${el.label} shows ${show(t)}`).toBeVisible(opts);
      }
      return;
    }
    case 'cards':
      return checkCards(root, el);
    case 'css': {
      const all = root.locator(el.selector);
      const n = await settle(() => all.count(), c => c >= el.min);
      expect.soft(n, `${el.label}: at least ${el.min}`).toBeGreaterThanOrEqual(el.min);
      const first = visible(all);
      await expect.soft(first, el.label).toBeVisible(opts);
      if (el.text) await expect.soft(first, `${el.label} text`).toHaveText(el.text, opts);
      return;
    }
  }
}

async function checkCards(root: Root, el: Extract<UiElement, { kind: 'cards' }>) {
  const cards = root.locator(el.selector);
  const n = await settle(() => cards.count(), c => c >= el.min);
  expect.soft(n, `${el.label}: at least ${el.min} cards`).toBeGreaterThanOrEqual(el.min);
  const p = el.parts;
  for (let i = 0; i < n; i++) {
    const card = cards.nth(i);
    const info = await card.evaluate((c: HTMLElement, titleSel) => {
      const a = (c.tagName === 'A' ? c : c.querySelector('a')) as HTMLAnchorElement | null;
      const title = titleSel === 'self' ? c.innerText : (c.querySelector(titleSel as string) as HTMLElement | null)?.innerText;
      return { href: a?.getAttribute('href') ?? '', target: a?.target ?? '', rel: a?.rel ?? '', title: (title ?? '').replace(/\s+/g, ' ').trim() };
    }, p.title ?? 'self');
    const name = `${el.label} #${i + 1}${info.title ? ` "${info.title.slice(0, 60)}"` : ''}`;
    await test.step(name, async () => {
      if (p.title) expect.soft(info.title, `${name}: has a title`).not.toBe('');
      if (p.href) expect.soft(info.href, `${name}: link target`).toMatch(p.href);
      if (p.newTab) {
        expect.soft(info.target, `${name}: opens in a new tab`).toBe('_blank');
        expect.soft(info.rel, `${name}: rel=noopener`).toMatch(/noopener/);
      }
      if (p.image) await expectLoaded(card.locator('img').first(), `${name}: image`);
      for (const [sel, re] of Object.entries(p.text ?? {})) {
        const t = await card.locator(sel).first().innerText({ timeout: STEP_TIMEOUT }).catch(() => '');
        expect.soft(t.trim(), `${name}: ${sel}`).toMatch(re);
      }
    });
  }
}

/** Every <img> on the page (after scrolling the lazy ones in) has actually loaded. */
async function brokenImages(page: Page): Promise<string[]> {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise(r => setTimeout(r, 60));
    }
  });
  await page.waitForLoadState('load');
  await expect
    .poll(() => page.evaluate(() => [...document.images].filter(i => i.getAttribute('loading') !== 'lazy' && !i.complete).length), { timeout: 10_000 })
    .toBe(0)
    .catch(() => {});
  return page.evaluate(() =>
    [...document.images]
      .filter(i => i.getBoundingClientRect().width > 0 && i.complete && i.naturalWidth === 0)
      .map(i => i.currentSrc || i.src),
  );
}

async function visibleHeadings(page: Page): Promise<string[]> {
  return page.locator('h1, h2').evaluateAll(hs =>
    hs
      .filter(h => !h.closest('#pw-test-banner') && h.getBoundingClientRect().width > 0 && getComputedStyle(h).visibility !== 'hidden')
      .map(h => ({ t: (h as HTMLElement).innerText.replace(/\s+/g, ' ').trim(), y: h.getBoundingClientRect().top + window.scrollY }))
      .sort((a, b) => a.y - b.y)
      .map(h => h.t),
  );
}

/** Registers the UI suite: one test per section, plus heading order and image health. */
export function runUiSuite(inv: UiInventory, extra?: (fixture: { goto: (page: Page, request: APIRequestContext) => Promise<string> }) => void) {
  test.describe(`${inv.title} – UI elements`, () => {
    test.describe.configure({ timeout: 90_000 });

    const goto = async (page: Page, request: APIRequestContext) => {
      const path = typeof inv.path === 'string' ? inv.path : await inv.path(request);
      const res = await page.goto(path, { waitUntil: 'domcontentloaded' });
      expect(res?.status(), `${path} should load`).toBeLessThan(400);
      await expect(page.locator('h1').first()).toBeVisible({ timeout: 15_000 });
      return path;
    };

    for (const section of inv.sections) {
      test(`${section.name}`, async ({ page, request }) => {
        await goto(page, request);
        const root = section.scope ? page.locator(section.scope).first() : page;
        for (const el of section.elements) {
          await test.step(describe(el), () => checkElement(page, root, el));
        }
      });
    }

    if (inv.headingOrder) {
      const order = inv.headingOrder;
      test('sections appear in the designed order', async ({ page, request }) => {
        await goto(page, request);
        const headings = await visibleHeadings(page);
        const positions = order.map(t => headings.findIndex(h => matcher(t).test(h)));
        order.forEach((t, i) => expect.soft(positions[i], `heading ${show(t)} is on the page`).toBeGreaterThanOrEqual(0));
        const found = positions.filter(p => p >= 0);
        expect(found, `headings in order — page has: ${JSON.stringify(headings)}`).toEqual([...found].sort((a, b) => a - b));
      });
    }

    test('every image on the page loads', async ({ page, request }) => {
      await goto(page, request);
      expect(await brokenImages(page)).toEqual([]);
    });

    extra?.({ goto });
  });
}

/** Path resolver for detail templates: first link matching `pattern` on a listing page. */
export function firstLinkOn(listing: string, pattern: RegExp) {
  return async (request: APIRequestContext) => {
    const html = await (await request.get(listing)).text();
    const href = [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]).find(h => pattern.test(h));
    if (!href) throw new Error(`No link matching ${pattern} on ${listing}`);
    return href;
  };
}
