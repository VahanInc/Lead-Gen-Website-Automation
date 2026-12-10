import { ui, blocks, runUiSuite, firstLinkOn } from '../../src/ui/uiInventory';

/** Role pages share one template; the job description itself varies per role. */
runUiSuite({
  title: 'Career role page (/careers/<role>/)',
  path: firstLinkOn('/careers/', /^\/careers\/[\w-]+\/$/),
  sections: [
    {
      name: 'Role header and description',
      elements: [
        ui.h1(/\S\.$/),
        ui.css('department · location line', '.jr-meta', { text: /^\S.* · \S.*/ }),
        ui.h2('About Vahan'),
        ui.text(/^At Vahan, we are building the first AI powered recruitment marketplace/),
        ui.css('job description headings', 'h2.jr-h', { min: 3 }),
        ui.css('job description paragraphs', 'p.jr-p', { min: 3 }),
        ui.link('Apply for this position', '#apply'),
      ],
    },
    {
      name: 'Application form fields',
      elements: [
        ui.field({ name: 'first', type: 'text', label: /^First Name/, required: true }),
        ui.field({ name: 'last', type: 'text', label: /^Last Name/, required: false }),
        ui.field({ name: 'email', type: 'email', label: /^Email/, required: true }),
        ui.field({ name: 'phone', type: 'tel', label: /^Phone/, required: true }),
        ui.field({ name: 'resumeUrl', type: 'url', label: /^Resume link/, placeholder: 'https://drive.google.com/…', required: true }),
        ui.text('Set sharing to “Anyone with the link can view” so our team can open it.'),
        ui.button('Submit Application'),
      ],
    },
    {
      name: 'Not the right role band',
      elements: [ui.h2('Not the right role for you?'), ui.link('View All Open Roles', '/careers/#open-roles')],
    },
    {
      name: 'Perks, values and backers',
      elements: [
        ui.h2('Perks & Benefits'),
        ...ui.texts('Unlimited PTO', 'Wellness Leaves', 'Medical Insurance', 'Professional Development', 'Referral Bonuses', 'Talent Density'),
        ui.h2('Our Values'),
        ...blocks.values,
        ui.h2(/^Our Mission Is Backed By The Best/i),
        ...blocks.backers,
      ],
    },
    {
      name: 'Bottom CTA: Ready to apply',
      elements: [
        ui.image('footer-bg.webp'),
        ui.text('Ready To Apply?'),
        ui.text('It takes a few minutes. We respond to every application.'),
        ui.link('Apply for This Role', '#apply'),
        ui.link('View All Roles', '/careers/#open-roles'),
      ],
    },
  ],
});
