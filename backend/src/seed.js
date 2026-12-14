// Starter content. Everything here can be edited in the admin dashboard afterwards.
const S = (slug, title, group, summary, work, items, measure) =>
  ({ slug, title, data: { group, summary, work, deliverables: items.split('|'), measure } });

export const services = [
  S('web-development', 'Web Development', 'Technology', 'Fast, maintainable websites built around how your buyers actually decide.', 'building and rebuilding websites', 'Information architecture and page planning|Responsive front-end build|Content management setup|Speed, accessibility and launch checks', 'page speed, enquiry rate and editor turnaround time'),
  S('web-application-development', 'Web Application Development', 'Technology', 'Browser-based products and portals that replace spreadsheets and manual follow-up.', 'designing and building web applications', 'Workflow and user-role mapping|API and database design|Interface build and testing|Deployment and monitoring', 'task completion time, error rate and active use'),
  S('mobile-app-development', 'Mobile App Development', 'Technology', 'Android and iOS apps for customers or field teams, planned around real use.', 'building mobile apps', 'Feature scoping and prototypes|Cross-platform app build|Store submission|Release and crash monitoring', 'activation, retention and crash-free sessions'),
  S('ecommerce-development', 'Ecommerce Development', 'Technology', 'Online stores with clear product pages, short checkouts and dependable back offices.', 'building online stores', 'Catalogue structure|Checkout and payment integration|Order and stock workflows|Analytics and conversion tracking', 'conversion rate, cart abandonment and order value'),
  S('custom-software-development', 'Custom Software Development', 'Technology', 'Software shaped to a process that off-the-shelf tools handle badly.', 'writing custom software', 'Process discovery|Technical specification|Incremental delivery|Documentation and handover', 'hours saved, defect rate and adoption'),
  S('ui-ux-design', 'UI and UX Design', 'Technology', 'Interfaces tested with people before they are expensive to change.', 'designing user interfaces', 'User journey research|Wireframes and prototypes|Design system|Usability testing', 'task success, drop-off points and support queries'),
  S('cloud-solutions', 'Cloud Solutions', 'Technology', 'Migration and hosting set up for predictable cost and calm operations.', 'moving and running systems in the cloud', 'Infrastructure review|Migration plan|Backups and recovery drills|Cost monitoring', 'uptime, recovery time and monthly cloud spend'),
  S('devops-services', 'DevOps Services', 'Technology', 'Automated testing and releases, so shipping stops being a risky event.', 'automating build and release work', 'Source control workflow|Build and test pipelines|Environment configuration|Alerting and logs', 'release frequency, failed changes and recovery time'),
  S('cybersecurity-services', 'Cybersecurity Services', 'Technology', 'Practical hardening for the systems and accounts your business depends on.', 'securing systems and accounts', 'Risk and access review|Vulnerability remediation|Backup and incident plan|Staff awareness sessions', 'open vulnerabilities, patch age and account coverage'),
  S('it-consulting', 'IT Consulting', 'Technology', 'Independent advice on what to buy, build, replace or leave alone.', 'advising on technology decisions', 'Current-state assessment|Options and cost comparison|Phased roadmap|Vendor evaluation', 'roadmap progress and avoided duplicate spend'),
  S('crm-integration', 'CRM Integration', 'Technology', 'A single record of every lead, connected to your site, ads and inbox.', 'connecting CRM systems', 'Pipeline design|Form and channel integration|Data clean-up|Team training', 'response time, lead follow-up and pipeline accuracy'),
  S('maintenance-support', 'Maintenance and Support', 'Technology', 'Updates, monitoring and fixes handled before they become outages.', 'maintaining live websites and software', 'Scheduled updates|Uptime monitoring|Backups|Agreed response times', 'uptime, resolution time and repeat issues'),
  S('seo', 'Search Engine Optimisation', 'Marketing', 'Technical, content and authority work that earns durable search visibility.', 'search engine optimisation', 'Technical audit|Keyword and intent mapping|On-page improvements|Monthly reporting', 'qualified organic visits, rankings for priority terms and enquiries'),
  S('local-seo', 'Local SEO', 'Marketing', 'Be found by nearby customers on search and maps.', 'local search optimisation', 'Business profile setup|Location page content|Review request process|Listing consistency', 'calls, direction requests and local rankings'),
  S('ppc-advertising', 'PPC Advertising', 'Marketing', 'Search and display campaigns managed against cost per qualified lead.', 'managing paid search campaigns', 'Account structure|Ad copy testing|Landing page alignment|Conversion tracking', 'cost per qualified lead and return on ad spend'),
  S('social-media-marketing', 'Social Media Marketing', 'Marketing', 'A consistent publishing rhythm with a clear job for every channel.', 'social media marketing', 'Channel strategy|Content calendar|Creative production|Community responses', 'engaged reach, profile actions and referred visits'),
  S('content-marketing', 'Content Marketing', 'Marketing', 'Articles, guides and case material that answer what buyers ask.', 'content marketing', 'Editorial plan|Expert interviews|Writing and editing|Distribution', 'organic entrances, time on page and assisted enquiries'),
  S('email-marketing', 'Email Marketing', 'Marketing', 'Permission-based email that nurtures leads and brings customers back.', 'email marketing', 'List segmentation|Automated journeys|Template design|Deliverability checks', 'clicks, replies, repeat orders and unsubscribes'),
  S('branding', 'Branding and Identity', 'Marketing', 'A recognisable identity and voice that hold up on every surface.', 'brand identity work', 'Positioning workshop|Logo and visual system|Voice guidelines|Templates', 'consistency across channels and branded search'),
  S('graphic-design', 'Graphic Design', 'Marketing', 'Campaign, sales and presentation design that looks like one company made it.', 'graphic design', 'Campaign creative|Sales collateral|Presentation templates|Print-ready files', 'turnaround time and creative performance'),
  S('video-marketing', 'Video Marketing', 'Marketing', 'Short, purposeful video for explaining, proving and selling.', 'video marketing', 'Scripting and storyboards|Production direction|Editing and captions|Channel versions', 'watch-through rate and actions after viewing'),
  S('conversion-rate-optimisation', 'Conversion Rate Optimisation', 'Marketing', 'Find where visitors give up, then test fixes.', 'improving conversion rates', 'Funnel analysis|Hypothesis backlog|A/B testing|Result write-ups', 'conversion rate and revenue per visitor'),
  S('analytics-reporting', 'Analytics and Reporting', 'Marketing', 'Tracking you can trust and reports people actually read.', 'setting up analytics', 'Measurement plan|Event and goal setup|Dashboards|Review sessions', 'data completeness and decisions taken from reports'),
  S('online-reputation-management', 'Online Reputation Management', 'Marketing', 'Monitor, answer and improve what people read about you.', 'managing online reputation', 'Mention monitoring|Response playbook|Review generation process|Search result review', 'rating trend, response time and review volume'),
];

const I = (slug, title, audience, challenge, goal, care) => ({ slug, title, data: { audience, challenge, goal, care } });

export const industries = [
  I('healthcare', 'Healthcare', 'patients and referring doctors', 'People need accurate information and an easy way to book, often while anxious.', 'more appointments from well-informed patients', 'Patient privacy, consent and careful medical claims'),
  I('education', 'Education', 'students and parents', 'Admissions are seasonal and families compare many institutions before enquiring.', 'a steadier flow of admission enquiries', 'Protection of student data and honest outcome claims'),
  I('real-estate', 'Real Estate', 'home buyers, tenants and investors', 'Leads go cold quickly and listing details change often.', 'faster follow-up on serious buyer enquiries', 'Accurate listings and required property disclosures'),
  I('retail', 'Retail', 'shoppers online and in store', 'Stock, price and promotions must agree across every channel.', 'more repeat purchases', 'Payment security and clear return terms'),
  I('manufacturing', 'Manufacturing', 'procurement teams and distributors', 'Technical buyers need specifications before they will talk to sales.', 'better-qualified requests for quotation', 'Version control for specifications and certifications'),
  I('hospitality', 'Hotels and Hospitality', 'travellers and event planners', 'Third-party booking platforms take margin and own the guest relationship.', 'more direct bookings', 'Live availability and fair cancellation wording'),
  I('restaurants', 'Restaurants and Food', 'diners and delivery customers', 'Customers decide within minutes from menus, photos and reviews.', 'more orders and table reservations', 'Current menus, allergen information and opening hours'),
  I('finance', 'Financial Services', 'individuals and business owners', 'Trust is hard won and every claim is scrutinised.', 'more consultations with suitable clients', 'Regulatory disclaimers, data security and audit trails'),
  I('logistics', 'Logistics and Transport', 'shippers and operations managers', 'Customers want status without phoning, and quotes depend on many variables.', 'quicker quotes and fewer status calls', 'Reliable tracking data and role-based access'),
  I('legal', 'Legal Services', 'individuals and companies seeking counsel', 'Prospects struggle to tell firms apart and need discretion.', 'more relevant first consultations', 'Confidentiality and professional advertising rules'),
  I('professional-services', 'Professional Services', 'business decision-makers', 'Expertise is invisible until it is explained well.', 'a stronger pipeline of advisory work', 'Client confidentiality in case material'),
  I('automotive', 'Automotive', 'vehicle buyers and service customers', 'Buyers research for weeks across models, finance and dealers.', 'more test drives and service bookings', 'Accurate pricing and finance terms'),
  I('travel', 'Travel and Tourism', 'holiday and business travellers', 'Plans are complex and demand swings with season and events.', 'more completed itinerary bookings', 'Transparent inclusions and refund conditions'),
  I('nonprofit', 'Non-profit Organisations', 'donors, volunteers and beneficiaries', 'Budgets are tight and supporters want to see where money goes.', 'more recurring supporters', 'Donor privacy and transparent reporting'),
];

// Portfolio and testimonials are clearly marked placeholders: replace them with real, approved work.
const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=75`;
const P = (slug, title, category, summary, photo) => ({ slug, title, data: { category, summary, image: img(photo), sample: true } });
export const projects = [
  P('clinic-booking-portal', 'Clinic booking portal', 'Technology', 'Sample project: appointment booking with doctor schedules and reminders.', '1551434678-e076c223a692'),
  P('manufacturer-catalogue', 'Manufacturer catalogue', 'Technology', 'Sample project: searchable product specifications with quotation requests.', '1486406146926-c627a92ad1ab'),
  P('retail-search-programme', 'Retail search programme', 'Marketing', 'Sample project: category page SEO and paid search for a retail chain.', '1460925895917-afdab827c52f'),
  P('hotel-direct-booking', 'Hotel direct booking', 'Marketing', 'Sample project: landing pages and email journeys to win direct stays.', '1497366811353-6870744d04b2'),
  P('logistics-dashboard', 'Logistics dashboard', 'Technology', 'Sample project: shipment status and exception alerts for operations teams.', '1519389950473-47ba0277781c'),
  P('education-admissions', 'Admissions campaign', 'Marketing', 'Sample project: enquiry funnel for a seasonal admissions window.', '1522071820081-009f0129c71c'),
];

export const testimonials = [1, 2, 3].map((n) => ({
  slug: `sample-${n}`, title: `Client name ${n}`,
  data: { role: 'Role, Company', quote: ['Replace this with a real quote about the problem we solved and what changed afterwards.', 'Replace this with a real quote about how communication and delivery felt during the project.', 'Replace this with a real quote about a measurable result the client is happy to share.'][n - 1], sample: true },
}));

const B = (slug, title, excerpt, body) => ({ slug, title, data: { excerpt, body } });
export const posts = [
  B('before-you-redesign', 'Five things to check before you redesign your website', 'A redesign can lose search traffic and leads. Check these first.', '## Know what already works\nList the pages that bring visitors and enquiries today. Keep their purpose and plan redirects for any address that changes.\n\n## Write the content early\nDesign built around placeholder text usually needs rework.\n\n## Agree how you will measure it\nDecide which actions count before launch, and confirm tracking records them.\n\n## Test on real phones\nCheck forms, menus and load time on a mid-range device.\n\n## Plan ownership\nName who updates content, renews domains and applies security updates.'),
  B('seo-and-ppc-together', 'When to use SEO, PPC or both', 'They answer different questions on different timelines.', '## Paid search for speed\nAds show quickly which terms bring suitable enquiries.\n\n## SEO for durability\nUseful pages keep working without a cost per click, but take months to build.\n\n## Use one to inform the other\nTerms that convert in ads are strong candidates for organic content.'),
  B('website-security-basics', 'Website security basics for small teams', 'Habits that remove the most common risks.', '## Protect accounts\nUse unique passwords and multi-factor sign-in.\n\n## Update on a schedule\nOld plugins and libraries are a common way in.\n\n## Test your backups\nA backup you have never restored is an assumption.'),
];

export const settings = {
  companyName: 'TECHXNOM SOLUTIONS',
  heroTitle: 'Technology that works. Marketing that gets it found.',
  heroText: 'TECHXNOM SOLUTIONS builds your websites and software, then brings the right people to them. One team, one plan.',
  heroImage: img('1497366216548-37526070297c'),
  heroImage2: img('1552664730-d307ca884978'),
  aboutImage: img('1600880292203-757bb62b4baf'),
  email: 'hello@example.com',
  phone: 'Add your phone number',
  address: 'Add your office address',
  hours: 'Monday to Saturday, 10:00 to 19:00 IST',
  linkedin: '', instagram: '', facebook: '',
};
