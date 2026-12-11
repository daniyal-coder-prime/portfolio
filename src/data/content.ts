// All page content lives here. Edit this file to change text on the site.

export const person = {
  name: 'Daniyal Nisar',
  role: 'Marketing automation specialist and technical VA',
  location: 'Karachi, Pakistan',
  timeZone: 'Asia/Karachi',
  email: 'rdaniyalnisar21@gmail.com',
  github: 'https://github.com/daniyal-coder-prime',
  headline: 'I build automations that run quietly in the background.',
  intro:
    'Three-plus years wiring CRMs, funnels, email platforms and ad tracking together with n8n, Zapier, Make and GoHighLevel. When an off-the-shelf integration falls short, I write the JavaScript or Python that closes the gap.',
};

// Automations that play in the hero box, one after another.
export const heroRuns = [
  {
    title: 'Outbound lead engine',
    steps: [
      { kind: 'Trigger', title: 'Source prospects', tool: 'Apollo.io', event: 'prospects.fetched' },
      { kind: 'Filter', title: 'Qualify the lead', tool: 'n8n', event: 'lead.qualified' },
      { kind: 'Store', title: 'Save the record', tool: 'Airtable', event: 'airtable.record_saved' },
      { kind: 'Action', title: 'Start outreach', tool: 'Cold email sequence', event: 'sequence.started' },
      { kind: 'Route', title: 'Hand reply to a rep', tool: 'CRM and webhooks', event: 'reply.routed' },
    ],
  },
  {
    title: 'SaaS onboarding pipeline',
    steps: [
      { kind: 'Trigger', title: 'Payment confirmed', tool: 'Webhook', event: 'payment.confirmed' },
      { kind: 'Action', title: 'Provision access', tool: 'REST API', event: 'access.provisioned' },
      { kind: 'Action', title: 'Send welcome sequence', tool: 'ActiveCampaign', event: 'welcome.sent' },
      { kind: 'Notify', title: 'Tell the team', tool: 'Slack', event: 'slack.posted' },
      { kind: 'Wait', title: 'Follow up after 48 hours', tool: 'n8n', event: 'followup.scheduled' },
    ],
  },
  {
    title: 'Lead intake to Sheets and Slack',
    steps: [
      { kind: 'Trigger', title: 'Form submitted', tool: 'Webhook', event: 'form.submitted' },
      { kind: 'Action', title: 'Clean the lead fields', tool: 'JavaScript in n8n', event: 'lead.cleaned' },
      { kind: 'Store', title: 'Log the lead row', tool: 'Google Sheets', event: 'sheet.row_added' },
      { kind: 'Notify', title: 'Alert sales', tool: 'Slack', event: 'slack.alert_sent' },
      { kind: 'Action', title: 'Send an auto-reply', tool: 'Email', event: 'reply.sent' },
    ],
  },
  {
    title: 'Sender domain health check',
    steps: [
      { kind: 'Trigger', title: 'Weekly schedule', tool: 'n8n', event: 'schedule.fired' },
      { kind: 'Action', title: 'Check DNS records', tool: 'SPF, DKIM and DMARC', event: 'dns.checked' },
      { kind: 'Filter', title: 'Compare with last week', tool: 'JavaScript in n8n', event: 'domains.graded' },
      { kind: 'Notify', title: 'Alert if a domain got worse', tool: 'Slack', event: 'slack.digest_sent' },
    ],
  },
  {
    title: 'Cold email reply router',
    steps: [
      { kind: 'Trigger', title: 'Reply received', tool: 'Webhook', event: 'reply.received' },
      { kind: 'Action', title: 'Classify the intent', tool: 'OpenAI API', event: 'intent.classified' },
      { kind: 'Route', title: 'Sort by intent', tool: 'n8n', event: 'reply.sorted' },
      { kind: 'Store', title: 'Update the CRM', tool: 'HubSpot', event: 'crm.updated' },
      { kind: 'Notify', title: 'Alert sales on buyers', tool: 'Slack', event: 'slack.alert_sent' },
    ],
  },
];

export type Automation = {
  title: string;
  art: string;
  summary: string;
  steps: string[];
  tools: string[];
};

// Work from roles and projects on the resume.
export const automations: Automation[] = [
  {
    title: 'Real estate lead qualification and routing',
    art: 'score',
    summary:
      'Quiz answers are scored and each lead is routed by intent. Time to booking went from 2 days to under 4 hours.',
    steps: [
      'Lead completes a Typeform quiz',
      'Weighted logic assigns a tier from S0 to S4',
      'High-intent leads go to Calendly booking',
      'Mid-tier leads enter a GoHighLevel nurture sequence',
    ],
    tools: ['n8n', 'Typeform', 'GoHighLevel', 'Calendly'],
  },
  {
    title: 'AI job and lead research',
    art: 'scan',
    summary:
      'Research and outreach that runs in the background. Hours of manual prospecting became an automated process.',
    steps: [
      'Scrape job listings',
      'Pull company and contact details',
      'Run AI company research',
      'Draft personalised outreach',
      'Store everything in Airtable',
    ],
    tools: ['n8n', 'Airtable', 'OpenAI API'],
  },
  {
    title: 'SaaS onboarding pipeline',
    art: 'timer',
    summary: 'Onboarding that starts the moment a payment clears and chases the customer if they stall.',
    steps: [
      'Payment confirmed',
      'Provision product access',
      'Send plan-specific welcome sequence',
      'Post Slack notification',
      'After 48 hours, follow up on unfinished steps',
    ],
    tools: ['n8n', 'ActiveCampaign', 'REST APIs', 'Slack'],
  },
  {
    title: 'Outbound lead engine',
    art: 'filter',
    summary:
      'Prospect sourcing through to first outreach with no manual input.',
    steps: [
      'Source prospects from Apollo.io',
      'Qualify each lead',
      'Save qualified leads to Airtable',
      'Trigger personalised cold outreach',
    ],
    tools: ['n8n', 'Apollo.io', 'Airtable'],
  },
  {
    title: 'Cold email infrastructure',
    art: 'dns',
    summary:
      'Sending setup built end to end to keep deliverability steady at scale.',
    steps: [
      'Set up sending domains',
      'Configure SPF, DKIM and DMARC',
      'Warm mailboxes',
      'Run multi-step sequences',
    ],
    tools: ['Cloudflare DNS', 'SPF', 'DKIM', 'DMARC'],
  },
  {
    title: 'Lead capture and routing',
    art: 'lanes',
    summary:
      'CRM, prospecting and email tools connected so every inbound and outbound lead reaches the right rep.',
    steps: [
      'Lead arrives from any channel',
      'Capture through webhook',
      'Tag the record',
      'Route to the right rep',
    ],
    tools: ['Webhooks', 'REST APIs', 'CRM'],
  },
  {
    title: 'Live visitor alerts',
    art: 'ping',
    summary:
      'The sales team hears about a site visitor the moment they land.',
    steps: ['Visitor lands on the site', 'Crisp webhook fires', 'Sales team gets an instant alert'],
    tools: ['Crisp', 'Webhooks', 'Slack API'],
  },
  {
    title: 'Form-to-CRM lead workflows',
    art: 'form',
    summary:
      'Lead capture for product campaigns where every submission is tagged, routed and followed up automatically.',
    steps: [
      'Form submitted on a GoHighLevel funnel',
      'Tag and route the lead',
      'Hand off between marketing, sales and operations',
      'Start the follow-up sequence',
    ],
    tools: ['GoHighLevel', 'Zapier', 'Webhooks'],
  },
  {
    title: 'Email marketing sequences',
    art: 'sequence',
    summary:
      'Campaign sequences with authenticated sending domains.',
    steps: [
      'Trigger on signup or tag',
      'Check conditions and segment the list',
      'Wait steps between messages',
      'Send from an SPF and DKIM authenticated domain',
    ],
    tools: ['ActiveCampaign', 'SPF', 'DKIM'],
  },
  {
    title: 'Campaign tracking and attribution',
    art: 'funnel',
    summary:
      'Tracking across landing pages, reported weekly with drop-off points flagged.',
    steps: [
      'Tag traffic with UTM parameters',
      'Fire Meta Pixel events',
      'Collect in Google Analytics',
      'Report funnel performance each week',
    ],
    tools: ['Meta Pixel', 'Conversions API', 'UTM', 'Google Analytics'],
  },
  {
    title: 'Operations dashboards',
    art: 'bars',
    summary:
      'Auto-updating bases for pipeline visibility, inventory tracking and rep activity. They replaced scattered spreadsheets.',
    steps: [
      'Automations write records to Airtable',
      'Bases update on their own',
      'Team reads live pipeline and activity views',
    ],
    tools: ['Airtable', 'Google Sheets'],
  },
];

export type Platform = {
  title: string;
  what: string;
  features: string[];
  stack: string[];
};

// Studio projects. Described by niche and feature only.
export const platforms: Platform[] = [
  {
    title: 'AI operations suite for a med spa',
    what: 'Handles client messages, after-hours calls and staff scheduling for a single-location clinic.',
    features: [
      'AI inbox for Facebook and Instagram messages with bilingual English and Spanish drafts',
      'A person approves, holds or edits every draft before it sends',
      'Urgent messages go straight to the owner',
      'After-hours AI voice receptionist with call transcripts',
      'Weekly staff schedule drafted automatically, with coverage gaps flagged',
      'Labor cost against revenue dashboard',
    ],
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'BullMQ', 'Twilio', 'Retell', 'Meta messaging', 'Claude API'],
  },
  {
    title: 'Field operations system for a telecom utility contractor',
    what: 'Runs the job lifecycle from purchase order to billing, for the office and for crews in the field.',
    features: [
      'AI intake turns purchase orders from email, folder or upload into jobs',
      'Unreadable or unclear files land in an approval queue, and duplicates are blocked',
      'Supplemental orders attach to the original job',
      'Seven-stage job lifecycle with alerts on stalled jobs',
      'Crew phone app that works offline, with daily reports translated from Spanish to English',
      'Photos stamped with time and place, exportable for Google Earth',
      'Ready-to-bill list and a multi-crew scheduler',
    ],
    stack: ['Laravel', 'Vue', 'Inertia', 'PostgreSQL', 'PWA', 'n8n', 'Slack'],
  },
  {
    title: 'Operations hub for a civil site-work contractor',
    what: 'One place for collections, invoices, jobs and bids.',
    features: [
      'Collections report from QuickBooks with filters and an audit trail',
      'Email invoice intake: AI reads the invoice, renames it and pushes it to QuickBooks after approval',
      'Job and equipment map',
      'Bid pipeline with AI supplier quote comparison',
      'Role-based sign-in for owner, office and superintendents',
    ],
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'QuickBooks Online', 'Microsoft 365'],
  },
  {
    title: 'Admin automation for a roofing and siding contractor',
    what: 'Cuts double entry between the phone system, email and the CRM.',
    features: [
      'Calls and emails logged into the CRM automatically',
      'AI replies to after-hours leads',
      'Order check against supplier confirmations to catch pricing errors',
      'Paperless crew portal that flags material shortages',
      'Owner dashboard with job profitability from QuickBooks',
    ],
    stack: ['AccuLynx', 'Dialpad', 'Outlook', 'QuickBooks Online'],
  },
  {
    title: 'Back-office automation for a home builder and rental manager',
    what: 'Moves invoices and job reporting between construction software and accounting without retyping.',
    features: [
      'Invoice flow from mailbox to construction software to accounting',
      'A person approves each batch before it posts',
      'Job status report filled automatically',
      'Rental payment entry and notice generation',
    ],
    stack: ['Buildertrend', 'QuickBooks', 'AppFolio'],
  },
];

export type Project = {
  title: string;
  kind: string;
  art: string;
  summary: string;
  steps?: string[];
  points?: string[];
  tools: string[];
  file?: string;
};

// Personal projects: built for myself or for practice. Add new entries here.
export const personalProjects: Project[] = [
  {
    title: 'AI portfolio builder',
    kind: 'No-code web platform',
    art: 'builder',
    summary: 'Upload a resume and get a portfolio website. Edit it live, pick a theme and publish.',
    steps: [
      'Upload a resume as PDF or DOCX',
      'Backend parses education, experience, projects and skills',
      'AI tidies the content, writes a summary and tags skills',
      'Edit any field with an instant live preview',
      'Pick a theme, then publish to a subdomain or export the site',
    ],
    tools: ['React', 'Tailwind CSS', 'ASP.NET Core', 'Entity Framework', 'SQL Server', 'spaCy', 'HuggingFace', 'OpenAI API'],
  },
  {
    title: 'Managix',
    kind: 'AI-assisted project management tool',
    art: 'tasks',
    summary: 'A cloud project management platform with an AI layer that takes routine decisions off a manager.',
    points: [
      'Resume parsing for skill extraction',
      'Task generation from meeting transcripts',
      'Workload and delay prediction',
    ],
    tools: ['React', '.NET 8', 'Azure', 'Python', 'SpaCy', 'Whisper', 'HuggingFace', 'Scikit-learn'],
  },
  {
    title: 'Sender domain health check',
    kind: 'Practice build, n8n workflow',
    art: 'health',
    summary: 'Watches the DNS records that keep cold email out of spam, and speaks up only when something gets worse.',
    steps: [
      'Runs every Monday morning',
      'Looks up SPF, DKIM and DMARC for each sending domain',
      'Grades each domain and compares it with last week',
      'Posts to Slack only if a domain got worse',
    ],
    tools: ['n8n', 'Cloudflare DNS', 'JavaScript', 'Slack'],
    file: '/workflows/sender-domain-health-check.json',
  },
  {
    title: 'Cold email reply router',
    kind: 'Practice build, n8n workflow',
    art: 'router',
    summary: 'Reads every reply to an outreach email, works out what the person wants and sends it to the right place.',
    steps: [
      'Reply arrives through a webhook',
      'AI labels the intent: interested, not interested, out of office or unsubscribe',
      'Interested replies alert sales in Slack',
      'Every reply updates the contact in Airtable',
    ],
    tools: ['n8n', 'OpenAI API', 'Airtable', 'Slack', 'Webhooks'],
    file: '/workflows/cold-email-reply-router.json',
  },
  {
    title: 'Workflow backup to GitHub',
    kind: 'Practice build, n8n workflow',
    art: 'backup',
    summary: 'A nightly safety net for my own n8n instance, so no workflow is ever lost to a bad edit.',
    steps: [
      'Runs every night',
      'Reads all workflows through the n8n API',
      'Commits only the new or changed ones to GitHub',
      'Posts a one-line summary to Discord',
    ],
    tools: ['n8n', 'GitHub API', 'REST APIs', 'Discord webhooks'],
    file: '/workflows/workflow-backup-to-github.json',
  },
];

export const method = [
  {
    title: 'Map the handoffs',
    body: 'I start with where a lead or a record changes hands, because that is where things get dropped.',
  },
  {
    title: 'Build the flow',
    body: 'Triggers, conditions, wait steps and routing in n8n, Zapier, Make or GoHighLevel. Code only where the tools run out.',
  },
  {
    title: 'Track it',
    body: 'Pixel events, UTM tags and live dashboards, so the team can see volume, drop-off and automation health.',
  },
  {
    title: 'Document it',
    body: 'SOPs and internal docs for every system, so the team can operate and troubleshoot without me.',
  },
];

export const toolbox = [
  { group: 'Automation and integration', items: ['n8n', 'Zapier', 'Make', 'REST APIs', 'Webhooks', 'JSON transformation'] },
  { group: 'Funnels and CRM', items: ['GoHighLevel', 'ActiveCampaign', 'Airtable', 'HubSpot', 'Google Sheets'] },
  { group: 'Tracking and attribution', items: ['Meta Pixel', 'Facebook Conversions API', 'PostHog', 'UTM management', 'Google Analytics'] },
  { group: 'Email infrastructure', items: ['SPF', 'DKIM', 'DMARC', 'Cloudflare DNS', 'Mailbox warming', 'Cold outreach sequencing'] },
  { group: 'Code', items: ['JavaScript', 'Python', 'HTML', 'CSS'] },
  { group: 'Platforms', items: ['Railway', 'GitHub', 'Cursor', 'Apollo.io', 'Crisp', 'Slack API', 'Discord webhooks'] },
];

export const experience = [
  {
    company: 'Growth Bridge Solutions',
    role: 'AI and Automation Specialist',
    dates: 'Nov 2025 to present',
    place: '',
    points: [
      'Work on custom operations platforms for service businesses: AI intake, approval queues, field apps and dashboards.',
      'Build AI features that keep a person on the approval, such as drafted message replies, invoice reading and after-hours voice reception.',
      'Connect each platform to the tools the business already runs on, including QuickBooks, Twilio and Meta messaging.',
    ],
  },
  {
    company: 'Pro Disk Network LLC',
    role: 'Marketing Automation and Operations Specialist',
    dates: 'Jan 2024 to present',
    place: 'Remote',
    points: [
      'Built outbound lead generation in n8n: Apollo.io sourcing, qualified leads saved to Airtable, personalised cold outreach triggered with no manual input.',
      'Designed cold email infrastructure end to end: domains, SPF, DKIM and DMARC through Cloudflare, mailbox warming and multi-step sequencing.',
      'Connected CRM, prospecting and email tools so every lead is captured, tagged and routed to the right rep.',
      'Wrote SOPs and internal documentation for every automation system.',
    ],
  },
  {
    company: 'GAOTek Inc.',
    role: 'Technical Marketing Associate',
    dates: 'Jun 2022 to Dec 2023',
    place: 'Karachi',
    points: [
      'Built lead capture workflows and form-to-CRM integrations for product campaigns.',
      'Managed GoHighLevel funnels and landing pages across several live campaigns at once.',
      'Configured ActiveCampaign sequences and campaign tracking with UTM parameters, Meta Pixel and Google Analytics.',
    ],
  },
  {
    company: 'Premier Software (Pvt) Ltd.',
    role: 'Junior Developer and Automation Analyst',
    dates: 'Aug 2021 to May 2022',
    place: 'Karachi',
    points: [
      'Built internal web tools and lightweight dashboards in HTML, CSS and JavaScript.',
      'Wrote Python and JavaScript scripts to clean exports, reformat records and sync data between systems through API calls.',
    ],
  },
  {
    company: 'Evantagesoft Private Limited',
    role: 'Technical VA and Automation Support',
    dates: 'Mar 2021 to Aug 2021',
    place: 'Karachi',
    points: [
      'Set up and maintained marketing pages, product listings and web content.',
      'Built admin automations for data entry, lead logging and notification routing with Zapier and Google Sheets.',
      'Handled tracking pixel setup, form embed troubleshooting and ad account configuration for campaign launches.',
    ],
  },
];

export const education = {
  school: 'Karachi Institute of Economics and Technology',
  degree: "Bachelor's in Computer Science",
};
