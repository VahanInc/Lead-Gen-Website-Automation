import { ui, blocks, runUiSuite } from '../../src/ui/uiInventory';

const agent = (name: string, desc: string) =>
  ui.reveal(`"${name}" agent`, page => page.locator('.agent-name', { hasText: name }), name, desc);

runUiSuite({
  title: 'Corporate page (/corporate/)',
  path: '/corporate/',
  headingOrder: [
    'Blue-Collar Hiring That Scales With You',
    'Hiring Comes Down To Three Things. We Deliver All Three.',
    'AI Agents Automating The Entire Hiring Process',
    'Case Studies And Testimonials From India’s Top Companies',
    'Looking For Something Else?',
  ],
  sections: [
    {
      name: 'Hero: headline, subtitle and Try Now form',
      elements: [
        ui.h1('Blue-Collar Hiring That Scales With You'),
        ui.text(/AI recruiter calls, screens, verifies, onboards,? and retains workers/),
        ...blocks.tryNow('Enter your number. Our AI recruiter will call you in seconds.'),
      ],
    },
    {
      name: 'Hero art: open-roles and latest-hire cards',
      elements: [
        ui.image('hero-person.webp'),
        ...ui.texts('Your Open Roles', '87 / 100 filled', 'Latest Hire • Verified', 'Ramesh Yadav', 'ID • Skills • Background Checked'),
        ...ui.images('hero-avatar-1.jpg', 'hero-avatar-2.jpg', 'hero-avatar-3.jpg', 'hero-hire-avatar.svg'),
      ],
    },
    { name: 'Client logo strip', elements: blocks.clientLogos },
    { name: 'Stats band', elements: blocks.companyStats },
    {
      name: 'Scale, Reliability, Quality',
      elements: [
        ui.h2('Hiring Comes Down To Three Things. We Deliver All Three.'),
        ...ui.images('scale.svg', 'reliability-hd.webp', 'quality.jpg'),
        ...ui.features(
          ['Scale', /^India's largest blue-collar network, built to deliver at any scale/],
          ['Reliability', '20 lakh+ workers placed across 900+ cities, with 9 out of 10 times commitments fulfilled.'],
          ['Quality', 'Workers who show up and stay, matched for fit, not just numbers on a sheet'],
        ),
      ],
    },
    {
      name: 'AI agents: each expands to its description',
      elements: [
        ui.h2('AI Agents Automating The Entire Hiring Process'),
        ui.image('intelligent-sourcing.svg'),
        ui.text('Intelligent Sourcing'),
        ui.text('Find high-intent candidates across every channel, drawn from India’s largest worker network'),
        agent('Smart Screening', 'Voice AI calls and qualifies every candidate in their own language. English today, with Tamil, Kannada, and Telugu rolling out next.'),
        agent('Best-Fit Matching', 'Matching built on India’s largest first-party blue-collar hiring dataset, so it sharpens with every hire.'),
        agent('Retention Intelligence', 'Signals that predict who will stay, so you hire workers who last.'),
        agent('Engagement Automation', 'Automated calls and nudges from first contact to first shift, 24/7.'),
        agent('Intelligent Sourcing', 'Find high-intent candidates across every channel, drawn from India’s largest worker network'),
      ],
    },
    {
      name: 'Case studies and testimonials',
      elements: [
        ui.h2('Case Studies And Testimonials From India’s Top Companies'),
        ...ui.logos(['blinkit-logo.png', 'blinkit'], ['shahi-logo.png', 'shahi exports'], ['zomato-logo.svg', 'zomato']),
        ui.text(/^“Vahan team is highly proactive and structured/),
        ui.text(/^“Vahan is a critical partner for Zomato/),
        ...ui.texts('Mohnish Rajput', 'GM Operations, Shahi Exports', 'Asunda Bhima Reddy', 'Program Manager, Zomato'),
        ui.link('Read the case study', '/case-studies/blinkit-attribution/'),
        ui.link('Read the case study', '/case-studies/shahi-exports/'),
        ui.link('Read the case study', '/case-studies/zomato-scale/'),
      ],
    },
    {
      name: 'Looking for something else: agencies and job-seekers cards',
      elements: [
        ui.h2('Looking For Something Else?'),
        ...ui.images('vahan-partners.svg', 'vahan-jobs.svg'),
        ...ui.texts('For Recruitment Agencies', 'Grow With India’s Biggest Demand Pool', 'Get steady demand, AI tools, and timely payouts to grow your recruitment business.', '10-Day payment cycle'),
        ui.link('Become a Recruitment Agency Partner', '/recruitment-agencies/'),
        ...ui.texts('For Job-seekers', 'Find Work in Your Language', 'Find real jobs from India\'s top employers. Apply by chat or voice, in your language.', '10 Lakh+ workers placed'),
        ui.link('Find Jobs Near You', '/jobs/'),
      ],
    },
    {
      name: 'Bottom CTA band',
      elements: [
        ui.image('footer-card-icon.webp'),
        ui.text('See What An AI Recruiter Can Do for Your Hiring'),
        ui.link('Talk To Our Hiring Team', '/contact/'),
      ],
    },
  ],
});
