import { ui, blocks, runUiSuite } from '../../src/ui/uiInventory';
import { PARTNER_SIGNUP_URL } from '../../src/pages/RecruitmentAgenciesPage';

/** Each tab shows its description only while selected. */
const capability = (name: string, desc: string, icon: string) => [
  ui.tab(new RegExp(`^${name}`)),
  ui.image(icon),
  ui.reveal(`"${name}" tab`, page => page.getByRole('tab', { name: new RegExp(`^${name}`) }), desc),
];

runUiSuite({
  title: 'Recruitment Agencies page (/recruitment-agencies/)',
  path: '/recruitment-agencies/',
  headingOrder: [
    'Build Your Recruitment Business. Let AI Do The Heavy Lifting.',
    'One Platform To Run Your Entire Recruitment Business.',
    'Everything You Need To Run And Grow A Recruitment Business.',
    'Meet The Recruitment Agencies Building Big Businesses With Vahan.',
    'Looking For Something Else?',
  ],
  sections: [
    {
      name: 'Hero: headline, subtitle, Try Now form and dashboard art',
      elements: [
        ui.h1('Build Your Recruitment Business. Let AI Do The Heavy Lifting.'),
        ui.text('Earn up to Rs 10 Lakh+ a month placing workers with India’s top employers, powered by AI.'),
        ...blocks.tryNow('Sign up and start referring in minutes.'),
        ui.image('hero-collage-hd.webp', 'Recruitment agency partner with an AI hot-leads dashboard showing 705 pre-qualified leads'),
      ],
    },
    { name: 'Client logo strip', elements: blocks.clientLogos },
    {
      name: 'Stats band',
      elements: ui.stats(
        ['30%', 'higher earnings with our tech'], ['₹10 Lakh+', 'a month for top recruitment agencies'],
        ['10 Days', 'payout cycle'], ['1.2 Lakh', 'leads daily'],
      ),
    },
    {
      name: 'Platform capabilities: six tabs and Get Started',
      elements: [
        ui.h2('One Platform To Run Your Entire Recruitment Business.'),
        ui.text('Manage every lead, every caller, and every rupee in one place.'),
        ui.image('ai-hot-leads.png'),
        ...capability('AI Hot Leads', 'AI surfaces your highest-intent candidates first.', 'icon-hot-leads.svg'),
        ...capability('Live Demand, 900\\+ Cities', 'Every open role from top clients, with salaries.', 'icon-live-demand.svg'),
        ...capability('Daily Performance', 'Track referrals, activations, and milestones.', 'icon-daily-performance.svg'),
        ...capability('Payout Transparency', 'See what was paid, what is coming, and why.', 'icon-payout.svg'),
        ...capability('2x Calls With Hotline', 'Double daily call attempts to onboard more.', 'icon-hotline.svg'),
        ...capability('Smart Cohorts', 'Push leads to the AI calling queue automatically.', 'icon-cohorts.svg'),
        ui.link('Get Started', PARTNER_SIGNUP_URL, { nth: 0 }),
      ],
    },
    {
      name: 'Benefits grid and 10-day payout banner',
      elements: [
        ui.h2('Everything You Need To Run And Grow A Recruitment Business.'),
        ...ui.features(
          ['30% Higher Earnings', 'Our tech helps you place more and earn more, month on month.'],
          ['Your Team, Multiplied by AI', 'AI calls, screens, and qualifies every lead within minutes, 24/7.'],
          ['No Lead Goes Cold', 'Automatic re-calls bring back stalled leads; your callers step in only when it counts'],
          ['Micro-Loans to Grow Your Business', 'Guarantee plans and a dedicated manager.'],
        ),
        ...ui.images('earn-more-icon.svg', 'team-icon.svg', 'no-lead-icon.svg', 'backed-icon.svg'),
        ui.text('Paid in 10 Days. Every Time.'),
        ui.text('Recruitment agencies on Vahan place up to 2.5x more workers a month.'),
        ui.link('Get Started', PARTNER_SIGNUP_URL, { nth: 1 }),
      ],
    },
    {
      name: 'Partner story videos',
      elements: [
        ui.h2('Meet The Recruitment Agencies Building Big Businesses With Vahan.'),
        ui.cards('story video', 'a.story-card', 3, {
          title: 'self', image: true, href: /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/, newTab: true,
          text: { ':scope': /\d+:\d{2}$/ },
        }),
        ui.link('Watch More Stories', '/partner-stories/'),
      ],
    },
    {
      name: 'Looking for something else: corporates and job-seekers cards',
      elements: [
        ui.h2('Looking For Something Else?'),
        ...ui.images('vahan-ai.jpg', 'vahan-jobs.svg'),
        ui.link(/For Corporates\s+Hire blue-collar talent at scale\./, '/corporate/'),
        ui.link(/For Job-seekers\s+Find real work, in your language\./, '/jobs/'),
      ],
    },
    {
      name: 'Bottom CTA band',
      elements: [
        ui.image('cta-card-bg.webp'),
        ui.text('Start Building Your Recruitment Business Today'),
        ui.link('Become a Recruitment Agency Partner', PARTNER_SIGNUP_URL),
      ],
    },
  ],
});
