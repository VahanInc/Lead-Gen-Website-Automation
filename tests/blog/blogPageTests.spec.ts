import { test, expect } from '../fixtures';
import { BlogPage, BlogPostPage } from '../../src/pages/BlogPage';
import { expectSeoBasics } from '../../src/pages/components';

test.describe('Blog listing (/blog/)', () => {
  test('hero, post cards, search and Find Jobs CTA are present', async ({ page }) => {
    const blog = new BlogPage(page);
    await blog.goto();

    await blog.verifyAllWithHighlight({
      hero: blog.heroHeading,
      firstPost: blog.postCards.first(),
      search: blog.searchBox,
      findJobs: blog.findJobsLink,
    });
    expect(await blog.postCards.count()).toBeGreaterThanOrEqual(5);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/blog\/$/);
  });

  test('every post card has a title, author/date line and a working link', async ({ page }) => {
    const blog = new BlogPage(page);
    await blog.goto();
    const posts = await blog.postTitlesAndHrefs();

    for (const p of posts) {
      expect(p.title, p.href).not.toBe('');
      expect(p.href).toMatch(/^\/blog\/[a-z0-9-]+\/$/);
    }
    const dates = await blog.postCards.evaluateAll(as => as.map(a => a.textContent ?? ''));
    for (const d of dates) expect(d).toMatch(/\d{1,2} [A-Z][a-z]+, \d{4}/);
    for (const p of posts.slice(0, 4)) expect((await page.request.get(p.href)).status(), p.href).toBe(200);
  });

  test('search suggests matching posts as you type', async ({ page }) => {
    const blog = new BlogPage(page);
    await blog.goto();

    await blog.searchBox.fill('swiggy');

    await expect(blog.searchBox).toHaveAttribute('aria-expanded', 'true');
    await expect(blog.searchResults.first()).toBeVisible();
    for (const t of await blog.searchResults.allTextContents()) expect(t.toLowerCase()).toContain('swiggy');
  });

  test('search is case-insensitive', async ({ page }) => {
    const blog = new BlogPage(page);
    await blog.goto();

    await blog.searchBox.fill('DELIVERY');

    await expect(blog.searchResults.first()).toBeVisible();
  });

  test('search with no match shows a "no posts" message', async ({ page }) => {
    const blog = new BlogPage(page);
    await blog.goto();

    await blog.searchBox.fill('zzqqxx-no-such-post');

    await expect(blog.noResults).toBeVisible();
    await expect(blog.searchResults).toHaveCount(0);
  });

  test('ArrowDown + Enter in search opens the highlighted post', async ({ page }) => {
    const blog = new BlogPage(page);
    await blog.goto();

    await blog.searchBox.fill('swiggy');
    await expect(blog.searchResults.first()).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\/blog\/[a-z0-9-]*swiggy[a-z0-9-]*\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/swiggy/i);
  });

  test('clicking a post card opens the post with the same title', async ({ page }) => {
    const blog = new BlogPage(page);
    await blog.goto();
    const [first] = await blog.postTitlesAndHrefs();

    await blog.postCards.first().click();

    await expect(page).toHaveURL(new RegExp(`${first.href}$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(first.title);
  });

  test('"Find Jobs" CTA opens the jobs page', async ({ page }) => {
    const blog = new BlogPage(page);
    await blog.goto();

    await blog.findJobsLink.click();

    await expect(page).toHaveURL(/\/jobs\/$/);
  });
});

test.describe('Blog post page', () => {
  let postHref = '';

  test.beforeEach(async ({ page }) => {
    const blog = new BlogPage(page);
    await blog.goto();
    postHref = (await blog.postTitlesAndHrefs())[1].href;
    await page.goto(postHref, { waitUntil: 'domcontentloaded' });
  });

  test('has one h1, breadcrumb, Article JSON-LD and canonical URL', async ({ page }) => {
    const post = new BlogPostPage(page);

    await expect(page.locator('h1')).toHaveCount(1);
    await expect(post.heading).toBeVisible();
    await expect(post.breadcrumb).toBeVisible();
    await expectSeoBasics(page, postHref, 'Article');
    await expect(page).toHaveTitle(((await post.heading.textContent()) ?? '').trim());
  });

  test('breadcrumb links back to Home and Blog', async ({ page }) => {
    const post = new BlogPostPage(page);
    const crumbs = post.breadcrumb.getByRole('link');

    await expect(crumbs.filter({ hasText: 'Blog' })).toHaveAttribute('href', /\/blog\/$/);
    await crumbs.filter({ hasText: 'Blog' }).click();

    await expect(page).toHaveURL(/\/blog\/$/);
  });

  test('table of contents links jump to their sections', async ({ page }) => {
    const post = new BlogPostPage(page);
    const count = await post.tocLinks.count();
    test.skip(count === 0, 'post has no table of contents');

    const link = post.tocLinks.nth(Math.min(2, count - 1));
    const target = ((await link.getAttribute('href')) ?? '').slice(1);
    await link.click();

    await expect(page.locator(`[id="${target}"]`)).toBeInViewport();
  });

  test('related blogs link to other posts', async ({ page }) => {
    const post = new BlogPostPage(page);

    await expect(post.relatedHeading).toBeVisible();
    const hrefs = await post.relatedPosts.evaluateAll(as => as.map(a => a.getAttribute('href')));
    expect(hrefs.length).toBeGreaterThanOrEqual(1);
    expect(hrefs).not.toContain(postHref);

    await post.relatedPosts.first().click();
    await expect(page).toHaveURL(new RegExp(`${hrefs[0]}$`));
  });

  test('links inside the post point to vahan.ai, not the old vahan.co domain', async ({ page }) => {
    // Known issue (Dec 2026): post bodies still link to vahan.co/jobs (redirects, but costs a hop + SEO).
    test.fail();
    const old = await page.locator('a[href*="vahan.co"]').evaluateAll(as =>
      as.map(a => a.getAttribute('href')).filter(h => !/mitra-leader\.vahan\.co/.test(h ?? '')),
    );
    expect(old).toEqual([]);
  });

  test('unknown blog slug returns 404', async ({ request }) => {
    const res = await request.get('/blog/this-post-does-not-exist-qa/');
    expect(res.status()).toBe(404);
  });
});
