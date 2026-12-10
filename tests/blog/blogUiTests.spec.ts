import { ui, runUiSuite, firstLinkOn } from '../../src/ui/uiInventory';

const POST = /^\/blog\/[\w-]+\/$/;
const BYLINE = /Team Vahan\s+\d{1,2} \w+, \d{4}$/;

runUiSuite({
  title: 'Blog (/blog/)',
  path: '/blog/',
  sections: [
    {
      name: 'Hero: headline and subtitle',
      elements: [ui.h1('Delivery Job Tips & Insights'), ui.text('Read tips, earnings guides, and stories for delivery riders across India.')],
    },
    {
      name: 'Featured post and side posts',
      elements: [
        ui.cards('featured post', 'a.feature-card', 1, { title: 'self', image: true, href: POST }),
        ui.css('featured post title', '.feature-title'),
        ui.cards('side post', 'a.side-card', 3, { title: 'self', image: true, href: POST, text: { ':scope': BYLINE } }),
      ],
    },
    {
      name: 'Search box',
      elements: [
        ui.css('search combobox', 'input[role="combobox"][aria-label="Search blog posts by title"][placeholder="Search..."]'),
        ui.image('search-icon.svg'),
      ],
    },
    {
      name: 'All posts grid',
      elements: [ui.cards('post', 'a.post-card', 3, { title: 'self', image: true, href: POST, text: { ':scope': BYLINE } })],
    },
    {
      name: 'Bottom CTA band',
      elements: [ui.image('footer-card-bg'), ui.text('Find Your Next Delivery Job'), ui.link('Find Jobs', '/jobs/')],
    },
  ],
});

runUiSuite({
  title: 'Blog post (/blog/<slug>/)',
  path: firstLinkOn('/blog/', POST),
  sections: [
    {
      name: 'Breadcrumb, title, cover and byline',
      elements: [
        ui.css('breadcrumb', 'nav[aria-label="Breadcrumb"]'),
        ui.link('Home', '/'),
        ui.link('Blog', '/blog/'),
        ui.h1(/\S/),
        ui.css('cover image', 'img[src$="/public"]'),
        ui.image('vahan-logo-blog.svg'),
        ui.text('By Vahan'),
        ui.text(/^Updated: .+\|\s+Published: .+/),
      ],
    },
    {
      name: 'Table of contents and side CTA',
      elements: [
        ui.text('Table of Contents'),
        ui.css('contents links', '.bp-toc a[href^="#"], a[href^="#s-"]', { min: 2 }),
        ui.css('side card', '.bp-side-title'),
        ui.link('Get Started', '/jobs/', { nth: 0 }),
      ],
    },
    {
      name: 'Article body',
      elements: [ui.css('section headings', 'h2.bp-h2', { min: 2 }), ui.css('paragraphs', 'p.bp-p', { min: 5 })],
    },
    {
      name: 'Related blogs',
      elements: [
        ui.h2('Related Blogs'),
        ui.link('View all blogs', '/blog/'),
        ui.cards('related post', 'a.post-card', 1, { title: 'self', image: true, href: POST }),
      ],
    },
    {
      name: 'Bottom CTA band',
      elements: [ui.css('CTA text', '.cta-text', { text: /\S/ }), ui.css('CTA button', 'a.cta-btn[href="/jobs/"]')],
    },
  ],
});
