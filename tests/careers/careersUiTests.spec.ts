import { ui, blocks, runUiSuite } from '../../src/ui/uiInventory';

const MONTH = '(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)';

runUiSuite({
  title: 'Careers page (/careers/)',
  path: '/careers/',
  headingOrder: [
    'Help a Billion People Find Work.',
    'A Place To Learn, Grow, And Change Lives',
    'Why We Exist',
    'The Journey',
    'Our Values',
    'Open Roles',
    'Join A Team Making Headlines',
    'Our Mission Is Backed By The Best',
    'Perks & Benefits',
  ],
  sections: [
    {
      name: 'Hero: headline, subtitle, View Open Roles and team photos',
      elements: [
        ui.h1('Help a Billion People Find Work.'),
        ui.text('We’re building the AI tools for India’s 50 crore+ blue-collar workers. Join the team doing it.'),
        ui.link('View Open Roles', '#open-roles'),
        ...ui.texts('20 Lakh+ lives changed', 'Team of problem-solvers • Bengaluru HQ'),
        ...ui.images('team-1.webp', 'team-2.webp', 'team-3.webp'),
      ],
    },
    {
      name: 'A place to learn, grow and change lives',
      elements: [
        ui.h2('A Place To Learn, Grow, And Change Lives'),
        ...ui.images('problems-worth-solving.png', 'people-worth-working-with.png', 'growth-thats-yours.png'),
        ...ui.features(
          ['Problems worth solving', 'We use AI to tackle socioeconomic inequality at India scale.'],
          ['People worth working with', 'A handpicked team working on hard problems.'],
          ['Growth that’s yours', 'Personalised growth plans, not generic ladders.'],
        ),
      ],
    },
    {
      name: 'Why we exist: founder story and photo carousel',
      elements: [
        ui.h2('Why We Exist'),
        ui.text(/^During a visit home to Delhi, Madhav was helping his parents/),
        ui.text('That moment sparked Vahan.'),
        ui.text(/^In 2016, Madhav started Vahan as an education platform/),
        ui.text('Because opportunity shouldn’t depend on where you’re born.'),
        ui.text(/Madhav Krishna,\s*Founder and CEO, Vahan\./),
        ui.image('1.webp'),
        ...[1, 2, 3, 4, 5, 6].map(n => ui.tab(`Slide ${n}`)),
      ],
    },
    {
      name: 'The journey timeline: 2016 → 2026',
      elements: [
        ui.h2('The Journey'),
        ...ui.features(
          ['2016', /^Founded in Bengaluru\. The first product is Laxmi/],
          ['2019', /^Y Combinator \(S19\), and the pivot to jobs\./],
          ['2022', 'Named a Technology Pioneer by the World Economic Forum.'],
          ['2024', '$10M Series B led by Khosla Ventures, with Y Combinator and Vijay Shekhar Sharma participating.'],
          ['2025', /^OpenAI partners with Vahan\. Persol Group and Temasek’s LemmaTree invest\./],
          ['2026', /^Vahan turns 10\. 20 lakh\+ workers placed across 900\+ cities/],
        ),
        ui.css('timeline arrows', 'img.os-jr-arrow', { min: 6 }),
      ],
    },
    {
      name: 'Our values: eight value cards',
      elements: [
        ui.h2('Our Values'),
        ui.text('The core values that make us unique and shape how we work and grow together.'),
        ...blocks.values,
        ...ui.images('user-icon.svg', 'compassion-icon.svg', 'team-icon.svg', 'ownership-icon.svg', 'discomfort-icon.svg', 'perseverance-icon.svg', 'integrity-icon.svg', 'thinking-icon.svg'),
      ],
    },
    {
      name: 'Open roles: filters and role cards',
      elements: [
        ui.h2('Open Roles'),
        ui.select('Filter by department', []),
        ui.select('Filter by role type', ['Full-time']),
        ui.select('Filter by location', []),
        ui.css('department group', '.job-group-title'),
        ui.cards('role', '.job-row', 1, {
          title: '.job-title', href: /^\/careers\/[\w-]+\/$/,
          text: { '.job-loc': /\S · (Full-time|Part-time|Internship|Contract)$/, '.job-apply': /^Apply$/ },
        }),
      ],
    },
    {
      name: 'Join a team making headlines: press carousel',
      elements: [
        ui.h2('Join A Team Making Headlines'),
        // Arrows first: checking each card scrolls the carousel, which changes their state.
        ui.button('Previous stories', 'disabled'),
        // Enabled only when the cards overflow the viewport.
        ui.button('Next stories', 'any'),
        ui.cards('press card', 'a.hl-card', 3, {
          title: 'self', image: true, href: /^https:\/\//, newTab: true,
          text: { ':scope': new RegExp(` · ${MONTH} \\d{4}\\s*Read$`) },
        }),
      ],
    },
    { name: 'Backers logos', elements: [ui.h2('Our Mission Is Backed By The Best'), ...blocks.backers] },
    {
      name: 'Perks & benefits: six perk cards',
      elements: [
        ui.h2('Perks & Benefits'),
        ui.text('Benefits that look after you, your growth and the people you care about.'),
        ...ui.features(
          ['Unlimited PTO', 'We trust you to manage your time.'],
          ['Wellness Leaves', 'Monthly time off to recharge.'],
          ['Medical Insurance', 'Plans that cover you and your loved ones.'],
          ['Professional Development', 'Up to ₹1L a year for your growth.'],
          ['Referral Bonuses', 'Earn rewards for bringing in great people.'],
          ['Talent Density', 'A team that inspires and challenges you, every day.'],
        ),
        ...ui.images('unlimited-icon.svg', 'wellness-icon.svg', 'medical-icon.svg', 'professional-icon.svg', 'referral-icon.svg', 'talent-icon.svg'),
      ],
    },
    {
      name: 'Bottom CTA: write to HR',
      elements: [
        ui.image('footer-bg.webp'),
        ui.text('Don’t See A Role For You? Write To Us Anyway'),
        ui.text('We are always on the lookout for good talent.'),
        ...ui.images('hr-1.png', 'hr-2.png', 'hr-3.png'),
        ui.link('hr@vahan.ai', 'mailto:hr@vahan.ai'),
        ui.link('View Open Roles', '#open-roles', { nth: 1 }),
      ],
    },
  ],
});
