import { ui, runUiSuite } from '../../src/ui/uiInventory';

const nav = (label: string, ...links: [string, string][]) =>
  ui.reveal(`${label} menu`, page => page.locator('header.nav').getByText(label, { exact: true }), ...links.map(([name]) => name));

runUiSuite({
  title: 'Site header & footer (on /corporate/)',
  path: '/corporate/',
  sections: [
    {
      name: 'Header: logo, menus, Case Studies and Contact Us',
      scope: 'header.nav',
      elements: [
        ui.link(undefined, '/'),
        ui.css('logo (inline SVG image)', 'a.nav-logo img[alt="vahan"]'),
        ...ui.texts('Solutions', 'Company', 'Resources'),
        ui.link('Case Studies', '/case-studies/'),
        ui.link('Contact Us', '/contact/'),
      ],
    },
    {
      name: 'Header dropdown menus list every page',
      scope: 'header.nav',
      elements: [
        nav('Solutions', ['For Corporates', '/corporate/'], ['For Recruitment Agencies', '/recruitment-agencies/'], ['For Job Seekers', '/jobs/']),
        nav('Company', ['Careers', '/careers/'], ['Newsroom', '/newsroom/']),
        nav('Resources', ['Recruitment Agency Stories', '/partner-stories/'], ['Rider Hub', '/rider-adda/']),
      ],
    },
    {
      name: 'Footer: logo, columns, links, legal and social',
      scope: 'footer.footer',
      elements: [
        ui.link(undefined, '/'),
        ui.image('vahan-footer-logo.svg', 'vahan'),
        ui.css('company description', '.footer-desc', { text: /^India’s AI-powered workforce platform/ }),
        ...ui.texts('Solutions', 'Company', 'Resources', 'Contact'),
        ui.link('For Corporates', '/corporate/'),
        ui.link('For Recruitment Agencies', '/recruitment-agencies/'),
        ui.link('For Job Seekers', '/jobs/'),
        ui.link('Careers', '/careers/'),
        ui.link('Newsroom', '/newsroom/'),
        ui.link('Recruitment Agency Stories', '/partner-stories/'),
        ui.link('Rider Hub', '/rider-adda/'),
        ui.link('Case Studies', '/case-studies/'),
        ui.link('info@vahan.ai', 'mailto:info@vahan.ai'),
        ui.text(/^Copyright © \d{4} Vahan\.ai, Inc\. All rights reserved/),
        ui.link('Privacy Policy', '/privacy-policy.html', { newTab: true }),
        ui.link('Terms & Conditions', '/terms-of-use.html', { newTab: true }),
        ui.link(undefined, 'https://www.linkedin.com/company/vahan-inc-/', { newTab: true }),
        ui.link(undefined, 'https://www.youtube.com/@VahanDeliveryJobs', { newTab: true }),
        ui.css('LinkedIn icon label', 'a[aria-label="Vahan on LinkedIn"]'),
        ui.css('YouTube icon label', 'a[aria-label="Vahan on YouTube"]'),
      ],
    },
  ],
});
