import { ui, runUiSuite } from '../../src/ui/uiInventory';
import { PARTNER_SIGNUP_URL } from '../../src/pages/RecruitmentAgenciesPage';

const YOUTUBE = /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/;

runUiSuite({
  title: 'Recruitment Agency Stories (/partner-stories/)',
  path: '/partner-stories/',
  sections: [
    {
      name: 'Hero: headline and subtitle',
      elements: [
        ui.h1('They Built Their Recruitment Businesses. AI Did the Heavy Lifting.'),
        ui.text('Watch how recruitment agency partners across India built their businesses with Vahan.'),
      ],
    },
    {
      name: 'Featured story video',
      elements: [ui.cards('featured video', 'a.ps-feature', 1, { title: 'self', image: true, href: YOUTUBE, newTab: true })],
    },
    {
      name: 'Story video grid',
      elements: [
        ui.cards('story video', 'a.ps-card', 9, { title: 'self', image: true, href: YOUTUBE, newTab: true, text: { ':scope': /^\s*\d+:\d{2}\s+\S/ } }),
      ],
    },
    {
      name: 'Bottom CTA band',
      elements: [
        ui.image('footer-card-bg.webp'),
        ui.text('Start Building Your Recruitment Business Today'),
        ui.link('Become a Recruitment Agency Partner', PARTNER_SIGNUP_URL),
      ],
    },
  ],
});
