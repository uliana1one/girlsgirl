export const HOME_IMPACT_STATS = [
  {
    n: "96%",
    d: "of homeowners say they would be happy to hire a tradeswoman",
    src: "My Local Toolbox survey, UK, 2023",
  },
  {
    n: "+450%",
    d: 'growth in a year in searches for a "lady plumber near me"',
    src: "Google search data via My Local Toolbox, UK",
  },
  {
    n: "3.2%",
    d: "of US plumbers, pipefitters, and steamfitters are women",
    src: "IWPR / BLS, 2024",
  },
  {
    n: "1 roster",
    d: "built entirely of women, for women, across all six trades",
    src: "Girl's Girl",
  },
] as const;

export const HOME_IDEA_CHIPS = [
  "Background-checked",
  "Women-owned businesses",
  "Upfront pricing",
  "No referral markups",
  "hello@girlsgirlhq.com",
] as const;

export const HOME_ROSTER_SERVICES = [
  {
    href: "/san-francisco/plumber",
    title: "Plumbing",
    description:
      "Leaks, clogs, water heaters, toilets, and full installs, handled by licensed women plumbers.",
    tag: "CA licensed",
    tagClass: "tag--lic" as const,
    iconClass: "svc-ic--clay" as const,
  },
  {
    href: "/san-francisco/electrician",
    title: "Electrical",
    description:
      "Outlets, fixtures, panels, and EV chargers by licensed female electricians. Opening with launch.",
    tag: "CA licensed",
    tagClass: "tag--lic" as const,
    iconClass: "svc-ic--plum" as const,
  },
  {
    href: "/san-francisco/handywoman",
    title: "Handywork and repairs",
    description:
      "Mounting, patching, doors, and the whole odd-jobs list, done by a vetted handywoman.",
    tag: "No license needed",
    tagClass: "tag--free" as const,
    iconClass: "svc-ic--sage" as const,
  },
  {
    href: "/san-francisco/furniture-assembly",
    title: "Furniture and IKEA assembly",
    description:
      "Flat-pack beds, shelves, and desks built square, leveled, and tidied up after by a vetted pro.",
    tag: "No license needed",
    tagClass: "tag--free" as const,
    iconClass: "svc-ic--plum" as const,
  },
  {
    href: "/san-francisco/house-cleaning",
    title: "House cleaning",
    description:
      "Standard, deep, and move-out cleans by vetted women pros, with natural-product options.",
    tag: "Vetted and insured",
    tagClass: "tag--free" as const,
    iconClass: "svc-ic--clay" as const,
  },
  {
    href: "/san-francisco/movers",
    title: "Moving help",
    description:
      "Careful packing, lifting, and local moves across the city with a crew you actually chose.",
    tag: "Vetted and insured",
    tagClass: "tag--free" as const,
    iconClass: "svc-ic--sage" as const,
  },
] as const;

export const HOME_VETTING_ROWS = [
  {
    idx: "01",
    trade: "Identity",
    scope:
      "Government ID matched to the applicant and cross-checked against her business records.",
    when: "At application",
  },
  {
    idx: "02",
    trade: "Background",
    scope:
      "A third-party background screen focused on the safety flags that matter inside a home.",
    when: "After identity clears",
  },
  {
    idx: "03",
    trade: "License and insurance",
    scope:
      "An active California license and insurance, for the trades that legally require them.",
    when: "Where her trade requires it",
  },
  {
    idx: "04",
    trade: "References",
    scope:
      "References from past clients or employers, called and confirmed, not just collected.",
    when: "Before approval",
  },
  {
    idx: "05",
    trade: "Interview",
    scope:
      "A one-on-one video interview with our team, so nobody on the platform is anonymous.",
    when: "The final step",
  },
] as const;

export const HOME_WHY_STATS = [
  {
    n: "88%",
    d: "of US maids and housekeeping cleaners are women. Cleaning is women's work by the numbers, but rarely on women's terms.",
    src: "US Bureau of Labor Statistics, CPS, 2023",
  },
  {
    n: "3.2%",
    d: "of US plumbers, pipefitters, and steamfitters are women, a record high and still one of the smallest shares in any trade.",
    src: "IWPR analysis of BLS data, 2024",
  },
] as const;

export const HOME_FLOW_STEPS = [
  {
    sn: "STEP 01",
    title: "Post your job",
    body: "Describe the work in a sentence or two and set your neighborhood. It takes about a minute, and there is nothing to pay to post.",
  },
  {
    sn: "STEP 02",
    title: "Compare vetted women",
    body: "See matching profiles with rates, skills, and reviews side by side. You pick the pro; nobody is assigned to you.",
  },
  {
    sn: "STEP 03",
    title: "She does the work",
    body: "Your pro confirms the scope before she starts, so the price you approved is the price you pay. Changes need your OK first.",
  },
  {
    sn: "STEP 04",
    title: "Pay in the app",
    body: "No cash at the door. You pay through the platform when the job is done, and both sides leave a review that stays on the record.",
  },
] as const;

export const HOME_NEIGHBORHOODS = [
  "San Francisco",
  "Sausalito",
  "Mill Valley",
  "Tiburon",
  "Larkspur",
  "San Rafael",
  "Daly City",
  "South San Francisco",
  "Pacifica",
  "San Bruno",
  "Millbrae",
  "Burlingame",
  "San Mateo",
  "Oakland",
  "Berkeley",
  "Emeryville",
  "Alameda",
  "Albany",
] as const;

export const HOME_FAQ = [
  {
    q: "When does booking open?",
    a: "We are onboarding San Francisco tradeswomen now and open booking trade by trade as each roster is ready. Waitlist members get first access in their area, in the order they joined, before booking opens to the general public in San Francisco.",
  },
  {
    q: "Who actually does the work?",
    a: "Independent, women-owned businesses, not our employees. Each tradeswoman runs her own book, sets her own price, and carries her own license and insurance where her trade requires it. Girl's Girl vets, matches, and handles payment.",
  },
  {
    q: "How is pricing set?",
    a: 'Each pro shows her hourly rate or a flat project price before you book, and nothing is charged until you approve the scope. For typical market rates by trade, see the cost table on the <a href="/san-francisco">San Francisco page</a>.',
  },
  {
    q: "What does it cost to join?",
    a: "Nothing, on either side. The waitlist is free for clients, and joining as a tradeswoman is free too. We earn a small fee per completed job only, so we get paid when the work gets done, not before.",
  },
  {
    q: "Which areas do you cover?",
    a: "All of San Francisco, plus nearby Bay Area communities within about 30 minutes of the city, from Sausalito and San Rafael down the Peninsula to San Mateo and across to Oakland, Berkeley, and Alameda.",
  },
  {
    q: "Can I rebook the same pro?",
    a: "Yes, that is the point. When you find the plumber or cleaner you trust, you book her directly next time. The marketplace is built for repeat relationships, not one-off dispatches to whoever is nearest.",
  },
] as const;

export const HOME_WAITLIST_BENEFITS = [
  "First pick of booking slots when your service opens in your area",
  "A say in what we build next: waitlist replies shape the launch order",
  "Tradeswomen: early applications are vetted first and launch with the platform",
  "Leave the list anytime with one click",
] as const;
