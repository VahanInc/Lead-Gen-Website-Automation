import { ui, runUiSuite } from '../../src/ui/uiInventory';

const DATE = /^((Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) )?\d{4}$/;

runUiSuite({
  title: 'Newsroom (/newsroom/)',
  path: '/newsroom/',
  headingOrder: ['Vahan’s Newsroom', 'In The Press', 'Press Releases'],
  sections: [
    {
      name: 'Hero and Featured In logos',
      elements: [
        ui.h1('Vahan’s Newsroom'),
        ui.text('Keep up with the latest news from India’s largest AI recruiter for the blue-collar workforce.'),
        ui.image('hero-rule.svg'),
        ui.text('Featured In'),
        ...ui.logos(
          ['india-today-logo', 'India Today'], ['fortune-india-logo', 'Fortune India'], ['economic-times-logo', 'The Economic Times'],
          ['india-entrepreneur-logo', 'Entrepreneur India'], ['mit-sloan-logo', 'MIT Sloan Management Review'], ['ndtv-logo', 'NDTV'],
        ),
      ],
    },
    {
      name: 'In the press: article cards',
      elements: [
        ui.h2('In The Press'),
        ui.cards('press card', 'a.nr-card', 18, { title: 'self', image: true, href: /^https:\/\//, newTab: true, text: { ':scope': /\d{4}\s*Read$/ } }),
      ],
    },
    {
      name: 'Press releases: list and pager',
      elements: [
        ui.h2('Press Releases'),
        ui.css('release title', '.nr-release-title', { min: 6 }),
        ui.css('release date', '.nr-release-date', { min: 6, text: DATE }),
        ui.css('release source link', 'a.nr-release-link', { min: 6 }),
        ui.css('release source links open in a new tab', 'a.nr-release-link[target="_blank"][rel*="noopener"]', { min: 6 }),
        ui.button('Previous page', 'disabled'),
        ui.button('Page 1'),
        ui.button('Page 2'),
        ui.button('Next page'),
      ],
    },
    {
      name: 'Media inquiries',
      elements: [
        ui.image('media-inquiries-bg.webp'),
        ui.text('Media Inquiries'),
        ui.text('For press and media requests, write to us.'),
        ui.link('info@vahan.ai', 'mailto:info@vahan.ai'),
      ],
    },
  ],
});
