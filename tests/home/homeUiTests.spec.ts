import { ui, blocks, runUiSuite } from '../../src/ui/uiInventory';

const tab = (name: string, ...shows: (string | RegExp)[]) =>
  ui.reveal(`"${name}" tab`, page => page.locator('.tab-label', { hasText: name }), ...shows);

runUiSuite({
  title: 'Home page (/)',
  path: '/',
  headingOrder: [
    'Recruit With AI From India’s Largest Blue-Collar Worker Network',
    'One AI Engine. Three Sides Of India’s Blue-Collar Economy',
    'Case Studies And Testimonials From India’s Top Employers',
    'Making Headlines Across India',
  ],
  sections: [
    {
      name: 'Hero: headline, subtitle and Try Now form',
      elements: [
        ui.h1('Recruit With AI From India’s Largest Blue-Collar Worker Network'),
        ui.text('Our voice AI sources, screens, verifies, and onboards quality hires for you, at scale.'),
        ...blocks.tryNow('Enter your number. Our AI recruiter will call you in seconds.'),
      ],
    },
    {
      name: 'Client logo strip',
      elements: [
        ...blocks.clientLogos,
        ...ui.logos(['shahi-exports.png', 'Shahi Exports'], ['xpressbees.webp', 'Xpressbees'], ['tata-electronics.svg', 'Tata Electronics'], ['porter.svg', 'Porter']),
      ],
    },
    { name: 'Stats band', elements: blocks.companyStats },
    {
      name: 'Audience tabs: Corporates, Recruitment Agencies, Job-seekers panels',
      elements: [
        ui.h2('One AI Engine. Three Sides Of India’s Blue-Collar Economy'),
        ui.text('The companies hiring, the recruiters placing, and the workers earning. All on Vahan.'),
        tab('For Corporates', /^Hire blue-collar talent at scale\./, '5 Crore+ worker network', 'Talk To Our Hiring Team'),
        ui.image('corporate-hd.webp'),
        ui.link('Talk To Our Hiring Team', '/corporate/'),
        tab('For Recruitment Agencies', /^Grow your recruitment business with India’s biggest demand pool\./, '10-day payment cycle'),
        ui.link(undefined, '/recruitment-agencies/'),
        tab('For Job-seekers', /^Find real work, in your language\./, '20 lakh+ workers placed', 'Find Jobs Near You'),
        ui.link('Find Jobs Near You', '/jobs/'),
      ],
    },
    {
      name: 'Case studies and testimonials',
      elements: [
        ui.h2('Case Studies And Testimonials From India’s Top Employers'),
        ...ui.logos(['blinkit-logo.png', 'blinkit'], ['shahi-logo.png', 'shahi exports'], ['zomato-logo.svg', 'zomato']),
        ...ui.images('blinkit-story.webp', 'shahi-story.webp', 'zomato-image.webp'),
        ui.text(/^“Vahan team is highly proactive and structured/),
        ui.text(/^“Vahan is a critical partner for Zomato/),
        ui.text('How Blinkit turned multi-channel hiring into one clean attribution ledger.'),
        ...ui.texts('Mohnish Rajput', 'GM Operations, Shahi Exports', 'Asunda Bhima Reddy', 'Program Manager, Zomato', 'Food Delivery & Quick Commerce'),
        ui.link('Read the case study', '/case-studies/blinkit-attribution/'),
        ui.link('Read the case study', '/case-studies/shahi-exports/'),
        ui.link('Read the case study', '/case-studies/zomato-scale/'),
      ],
    },
    {
      name: 'Making Headlines: press cards',
      elements: [
        ui.h2('Making Headlines Across India'),
        ui.cards('press card', 'a.news-card', 3, {
          title: 'self', image: true, href: /^https:\/\//, newTab: true,
          text: { ':scope': /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \| \S/ },
        }),
      ],
    },
    {
      name: 'Bottom CTA band',
      elements: [
        ui.image('footer-card-image.webp'),
        ui.text('Shape The Future Of Blue-Collar Hiring With Us'),
        ui.link('Contact Us', '/contact/'),
      ],
    },
  ],
});
