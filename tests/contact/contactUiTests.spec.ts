import { ui, runUiSuite } from '../../src/ui/uiInventory';

runUiSuite({
  title: 'Contact page (/contact/)',
  path: '/contact/',
  headingOrder: ['Your Blue-Collar Workforce Is One Conversation Away', 'India’s Top Employers Hire With Vahan'],
  sections: [
    {
      name: 'Hero: headline, subtitle and stats',
      elements: [
        ui.h1('Your Blue-Collar Workforce Is One Conversation Away'),
        ui.text('Send us your high-volume hiring needs. Our AI recruiter and team take it from there.'),
        ...ui.stats(['20 Lakh+', 'workers placed'], ['900+', 'cities'], ['5 Crore+', 'worker network']),
      ],
    },
    {
      name: 'Lead form: every field and the submit button',
      elements: [
        ui.field({ name: 'employer-rep-name', type: 'text', placeholder: 'Your Name' }),
        ui.field({ name: 'company-name', type: 'text', placeholder: 'Company Name' }),
        ui.field({ name: 'phone-number', type: 'tel', placeholder: 'Contact No.' }),
        ui.field({ name: 'workforce-size', type: 'number', placeholder: 'Size of Workforce' }),
        ui.button('Increase size of workforce'),
        ui.button('Decrease size of workforce'),
        ui.css('industry dropdown', '.dropdown-selected', { text: /^\s*Industry\s*$/ }),
        ui.reveal('industry dropdown opens', page => page.locator('.dropdown-selected'), 'E-commerce', 'Food Delivery', 'Quick Commerce', 'Logistics', 'Retail', 'Manufacturing', 'Other'),
        ui.text('All information shared here is kept private to our Sales team only.'),
        ui.button('Contact Us'),
      ],
    },
    {
      name: 'Top employers logo grid',
      elements: [
        ui.h2('India’s Top Employers Hire With Vahan'),
        ...ui.logos(
          ['flipkart-color', 'Flipkart'], ['rapido-color', 'Rapido'], ['zepto-color', 'Zepto'], ['amazon-color', 'Amazon'],
          ['swiggy-color', 'Swiggy'], ['uber-color', 'Uber'], ['zomato-color', 'Zomato'], ['blinkit-color', 'Blinkit'],
          ['shahi-exports', 'Shahi Exports'], ['xpressbees', 'Xpressbees'], ['tata-electronics', 'Tata Electronics'], ['porter', 'Porter'],
        ),
      ],
    },
  ],
});
