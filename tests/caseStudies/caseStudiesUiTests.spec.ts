import { ui, blocks, runUiSuite, firstLinkOn } from '../../src/ui/uiInventory';

const CASE_STUDY = /^\/case-studies\/[\w-]+\/$/;

runUiSuite({
  title: 'Case Studies (/case-studies/)',
  path: '/case-studies/',
  headingOrder: ['The Results India’s Top Corporates Hire Us For', 'Browse All Case Studies'],
  sections: [
    {
      name: 'Hero: headline, subtitle and Explore All Stories',
      elements: [
        ui.h1('The Results India’s Top Corporates Hire Us For'),
        ui.text(/^See how India’s top corporates use Vahan’s AI recruiter to hire at scale/),
        ui.link('Explore All Stories', '#browse-case-studies'),
      ],
    },
    { name: 'Client logo strip', elements: blocks.clientLogos },
    {
      name: 'Stats band',
      elements: ui.stats(['25%', 'higher recruitment efficiency'], ['20%', 'lower cost per hire'], ['2-3 Days', 'average fulfilment time']),
    },
    {
      name: 'Browse all case studies: cards',
      elements: [
        ui.h2('Browse All Case Studies'),
        ui.cards('case study', 'a.cs-card', 4, { title: 'self', image: true, href: CASE_STUDY, text: { ':scope': /Read the case study$/ } }),
        ui.css('client logo on each card', 'a.cs-card img.cs-logo', { min: 4 }),
      ],
    },
    {
      name: 'Bottom CTA band',
      elements: [
        ui.image('cta-card-bg.webp'),
        ui.text('India’s Biggest Corporates Hire With Vahan. Join Them Today'),
        ui.link('Get Started', '/contact/'),
      ],
    },
  ],
});

runUiSuite({
  title: 'Case study page (/case-studies/<slug>/)',
  path: firstLinkOn('/case-studies/', CASE_STUDY),
  sections: [
    {
      // The "Client success story" eyebrow is shown on some studies and display:none on others (Shahi), so it isn't checked.
      name: 'Hero: title, Contact Us and hero photo',
      elements: [
        ui.h1(/\S/),
        ui.link('Contact Us', '/contact/'),
        ui.css('hero photo', '.cs-hero-photo'),
      ],
    },
    {
      name: 'Result stats',
      elements: [ui.css('stat number', '.stat-num', { min: 3 }), ui.css('stat label', '.stat-label', { min: 3 })],
    },
    {
      name: 'Company overview and story snapshot',
      elements: [
        ui.text('Company Overview'),
        ui.text('Story Snapshot'),
        ui.css('overview paragraphs', '.cs-overview-p', { min: 2 }),
        ui.text(/^Industry: \S/),
        ui.text(/^Use Case: \S/),
      ],
    },
    {
      // Section titles differ per study (Zomato: "The Challenge", Shahi: "Scaling Hiring with…").
      name: 'Story: challenge, solution and impact sections',
      elements: [
        ui.css('story section headings', 'h2.cs-h2', { min: 3 }),
        ui.css('story paragraphs', '.cs-body p, .cs-article p', { min: 3 }),
        ui.css('solution bullet points', '.cs-point', { min: 2 }),
        ui.css('story figure', '.cs-figure img'),
      ],
    },
    {
      name: 'Related case studies',
      elements: [ui.cards('related case study', 'a.cs-card', 1, { title: 'self', image: true, href: CASE_STUDY, text: { ':scope': /Read the case study$/ } })],
    },
  ],
});
