export type FieldType = "text" | "textarea" | "number" | "select" | "multiselect";

export interface FormField {
  id: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  hint?: string;
  options?: { value: string; label: string }[];
  required?: boolean;
}

export interface TaskTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  agents: string[];
  fields: FormField[];
  outputInstructions: string;
  autoChain?: string[];
}

export const CATEGORIES = [
  { id: "paid-media", label: "Paid Media" },
  { id: "seo-content", label: "SEO & Content" },
  { id: "social-media", label: "Social Media" },
  { id: "growth-strategy", label: "Growth & Strategy" },
  { id: "analytics", label: "Analytics & Reporting" },
  { id: "creative", label: "Creative & Copy" },
  { id: "ecommerce", label: "E-Commerce" },
  { id: "sales", label: "Sales & Outbound" },
  { id: "china", label: "China Marketing" },
] as const;

export const TEMPLATES: TaskTemplate[] = [
  // ── Paid Media ───────────────────────────────────────────────
  {
    id: "ppc-audit",
    title: "Google Ads / PPC Audit",
    description: "Comprehensive audit of your paid search account with 200+ checkpoints, prioritized fixes, and projected impact.",
    category: "paid-media",
    agents: ["paid-media-auditor.mdc", "ppc-campaign-strategist.mdc"],
    autoChain: ["tracking-setup", "ad-creative", "search-query-analysis"],
    fields: [
      { id: "business", label: "Business / Offer Description", type: "textarea", placeholder: "Describe your business, products, and main value proposition…", required: true },
      { id: "geo", label: "Target Geography", type: "text", placeholder: "e.g. US nationwide, UK, DACH region…", required: true },
      { id: "audience", label: "Target Audience", type: "textarea", placeholder: "Who are your ideal customers? Demographics, interests, buying behavior…" },
      { id: "spend", label: "Current Monthly Ad Spend ($)", type: "number", placeholder: "e.g. 5000" },
      { id: "campaigns", label: "Main Campaigns / Products", type: "textarea", placeholder: "List your main campaigns, product lines, or service categories…" },
      { id: "urls", label: "Landing Page URLs", type: "textarea", placeholder: "One URL per line…", hint: "Add the main landing pages your ads point to" },
    ],
    outputInstructions: `Produce a comprehensive PPC audit report with:
1. **Executive Summary** — 3-5 sentence overview of account health
2. **Audit Findings** — Organized by category (Structure, Tracking, Bidding, Keywords, Creative, Landing Pages) with severity ratings (Critical, High, Medium, Low)
3. **Top Opportunities** — The 5 biggest opportunities with projected impact
4. **Suggested Account Structure** — How to reorganize for better performance
5. **7-Day Priority Actions** — What to fix this week
6. **30-Day Roadmap** — Strategic improvements for the next month`,
  },
  {
    id: "paid-social-strategy",
    title: "Paid Social Strategy",
    description: "Full-funnel paid social strategy for Meta, LinkedIn, TikTok, Pinterest, X, and Snapchat.",
    category: "paid-media",
    agents: ["paid-social-strategist.mdc"],
    autoChain: ["ad-creative", "tracking-setup"],
    fields: [
      { id: "business", label: "Business / Product Description", type: "textarea", placeholder: "What does your business sell or offer?", required: true },
      { id: "goal", label: "Primary Goal", type: "select", options: [
        { value: "awareness", label: "Brand Awareness" },
        { value: "leads", label: "Lead Generation" },
        { value: "sales", label: "Direct Sales / E-Commerce" },
        { value: "app-installs", label: "App Installs" },
        { value: "signups", label: "Signups / Trials" },
      ], required: true },
      { id: "platforms", label: "Platforms", type: "multiselect", options: [
        { value: "meta", label: "Meta (Facebook/Instagram)" },
        { value: "linkedin", label: "LinkedIn" },
        { value: "tiktok", label: "TikTok" },
        { value: "pinterest", label: "Pinterest" },
        { value: "x", label: "X (Twitter)" },
        { value: "snapchat", label: "Snapchat" },
      ], required: true },
      { id: "budget", label: "Monthly Budget ($)", type: "number", placeholder: "e.g. 3000" },
      { id: "audience", label: "Target Audience", type: "textarea", placeholder: "Demographics, interests, behaviors…" },
    ],
    outputInstructions: `Produce a full-funnel paid social strategy with:
1. **Strategy Overview** — Goal, audience, funnel stages
2. **Platform-by-Platform Plan** — For each selected platform: targeting, ad formats, budget allocation
3. **Audience Segments** — Custom and lookalike audience recommendations
4. **Creative Direction** — Ad format recommendations, copy themes, visual guidelines
5. **Budget Allocation** — How to split budget across platforms and funnel stages
6. **KPIs & Measurement** — What to track and target benchmarks
7. **Testing Roadmap** — First 30 days of experiments`,
  },
  {
    id: "search-query-analysis",
    title: "Search Query Analysis",
    description: "Deep search term analysis with negative keyword design and query-to-intent mapping.",
    category: "paid-media",
    agents: ["search-query-analyst.mdc", "ppc-campaign-strategist.mdc"],
    autoChain: ["ppc-audit", "seo-plan"],
    fields: [
      { id: "business", label: "Business Description", type: "textarea", placeholder: "What does your business do?", required: true },
      { id: "keywords", label: "Current Target Keywords", type: "textarea", placeholder: "List your main keywords, one per line…", required: true },
      { id: "negatives", label: "Known Negative Keywords (if any)", type: "textarea", placeholder: "Any negatives you already use…" },
      { id: "matchTypes", label: "Match Types in Use", type: "multiselect", options: [
        { value: "broad", label: "Broad Match" },
        { value: "phrase", label: "Phrase Match" },
        { value: "exact", label: "Exact Match" },
      ] },
      { id: "issues", label: "Known Issues / Concerns", type: "textarea", placeholder: "e.g. High CPA on certain terms, irrelevant traffic…" },
    ],
    outputInstructions: `Produce a search query analysis with:
1. **Keyword Intent Mapping** — Classify each keyword by intent (transactional, informational, navigational)
2. **Match Type Recommendations** — Optimal match type strategy
3. **Negative Keyword Plan** — Comprehensive negative keyword list organized by theme
4. **Query Expansion Opportunities** — New keyword ideas based on intent gaps
5. **Priority Actions** — Top 10 immediate optimizations`,
  },
  {
    id: "programmatic-display",
    title: "Programmatic & Display Strategy",
    description: "Plan your display, programmatic, and ABM display campaigns across GDN, DV360, and trade desks.",
    category: "paid-media",
    agents: ["programmatic-display-buyer.mdc"],
    autoChain: ["tracking-setup", "ad-creative"],
    fields: [
      { id: "business", label: "Business / Product Description", type: "textarea", required: true, placeholder: "What are you advertising?" },
      { id: "goal", label: "Campaign Goal", type: "select", options: [
        { value: "awareness", label: "Brand Awareness" },
        { value: "consideration", label: "Consideration / Traffic" },
        { value: "retargeting", label: "Retargeting / Remarketing" },
        { value: "abm", label: "Account-Based Marketing (ABM)" },
      ], required: true },
      { id: "budget", label: "Monthly Budget ($)", type: "number", placeholder: "e.g. 10000" },
      { id: "audience", label: "Target Audience", type: "textarea", placeholder: "Who should see these ads?" },
      { id: "platforms", label: "Platforms / Networks", type: "multiselect", options: [
        { value: "gdn", label: "Google Display Network" },
        { value: "dv360", label: "DV360" },
        { value: "tradedesk", label: "The Trade Desk" },
        { value: "other", label: "Other DSPs" },
      ] },
    ],
    outputInstructions: `Produce a programmatic display strategy with:
1. **Strategy Overview** — Goals, KPIs, approach
2. **Audience Strategy** — Targeting layers, segments, data sources
3. **Inventory & Placement Plan** — Where ads will run
4. **Creative Specifications** — Sizes, formats, dynamic creative recommendations
5. **Budget & Bidding** — Allocation and bid strategy
6. **Measurement & Optimization** — Viewability, attribution, optimization cadence`,
  },
  {
    id: "tracking-setup",
    title: "Tracking & Measurement Plan",
    description: "Audit and plan your conversion tracking, tag management, and attribution setup.",
    category: "paid-media",
    agents: ["tracking-measurement-specialist.mdc"],
    autoChain: ["analytics-dashboard", "ppc-audit"],
    fields: [
      { id: "platforms", label: "Advertising Platforms in Use", type: "multiselect", options: [
        { value: "google-ads", label: "Google Ads" },
        { value: "meta", label: "Meta Ads" },
        { value: "linkedin", label: "LinkedIn Ads" },
        { value: "tiktok", label: "TikTok Ads" },
        { value: "microsoft", label: "Microsoft Ads" },
      ], required: true },
      { id: "analytics", label: "Analytics Platform", type: "select", options: [
        { value: "ga4", label: "Google Analytics 4" },
        { value: "adobe", label: "Adobe Analytics" },
        { value: "mixpanel", label: "Mixpanel" },
        { value: "other", label: "Other" },
      ] },
      { id: "tagManager", label: "Tag Manager", type: "select", options: [
        { value: "gtm", label: "Google Tag Manager" },
        { value: "tealium", label: "Tealium" },
        { value: "segment", label: "Segment" },
        { value: "none", label: "None / Direct" },
      ] },
      { id: "conversions", label: "Key Conversions to Track", type: "textarea", placeholder: "e.g. Purchase, Lead form submit, Phone call, Newsletter signup…", required: true },
      { id: "issues", label: "Known Tracking Issues", type: "textarea", placeholder: "Any discrepancies, missing data, or concerns…" },
    ],
    outputInstructions: `Produce a tracking & measurement plan with:
1. **Current State Assessment** — What's likely set up correctly and what's missing
2. **Conversion Tracking Plan** — For each conversion: event name, trigger, platform tags needed
3. **Tag Management Setup** — GTM container structure, tag firing rules
4. **Attribution Recommendations** — Which model to use and why
5. **Server-Side Tracking** — Whether CAPI / server-side is needed and how to set up
6. **QA Checklist** — How to verify everything is working
7. **Priority Implementation Order** — What to fix first`,
  },

  // ── SEO & Content ────────────────────────────────────────────
  {
    id: "seo-plan",
    title: "SEO Content & Keyword Plan",
    description: "Keyword clusters, content calendar, and page-level recommendations to grow organic traffic.",
    category: "seo-content",
    agents: ["seo-specialist.mdc", "content-creator.mdc"],
    autoChain: ["content-strategy", "baidu-seo"],
    fields: [
      { id: "url", label: "Website URL", type: "text", placeholder: "https://yoursite.com", required: true },
      { id: "topic", label: "Primary Topic or Product", type: "textarea", placeholder: "What is your main product, service, or topic area?", required: true },
      { id: "market", label: "Target Market & Language", type: "text", placeholder: "e.g. US English, UK market, global…" },
      { id: "competitors", label: "Main Competitors", type: "textarea", placeholder: "List competitor websites or brands…" },
      { id: "aggressiveness", label: "Aggressiveness Level", type: "select", options: [
        { value: "conservative", label: "Conservative — steady, safe growth" },
        { value: "moderate", label: "Moderate — balanced risk/reward" },
        { value: "aggressive", label: "Aggressive — fast growth, high output" },
      ], required: true },
    ],
    outputInstructions: `Produce a comprehensive SEO & content plan with:
1. **SEO Opportunity Summary** — Current state assessment and opportunity size
2. **Keyword Clusters** — Grouped by topic/intent with estimated difficulty and volume
3. **Content Calendar** — 12-week content plan with titles, target keywords, and content types
4. **Page-Level Recommendations** — For the main pages: title tags, meta descriptions, content gaps
5. **Technical SEO Quick Wins** — Top technical issues to address
6. **Link Building Strategy** — Approaches for building authority
7. **KPIs & Milestones** — What to track and when to expect results`,
  },
  {
    id: "baidu-seo",
    title: "Baidu SEO Strategy",
    description: "Chinese search optimization for Baidu with ICP compliance, keyword research, and mobile-first indexing.",
    category: "seo-content",
    agents: ["baidu-seo-specialist.mdc", "seo-specialist.mdc"],
    autoChain: ["xiaohongshu-strategy", "wechat-strategy"],
    fields: [
      { id: "url", label: "Website URL", type: "text", placeholder: "https://yoursite.cn", required: true },
      { id: "business", label: "Business Description", type: "textarea", placeholder: "Describe your business and what you offer in China…", required: true },
      { id: "icp", label: "ICP Status", type: "select", options: [
        { value: "have", label: "Have ICP license" },
        { value: "pending", label: "Applying for ICP" },
        { value: "none", label: "No ICP yet" },
        { value: "unsure", label: "Not sure" },
      ] },
      { id: "keywords", label: "Target Keywords (Chinese or English)", type: "textarea", placeholder: "Key search terms your audience uses…" },
      { id: "competitors", label: "Chinese Market Competitors", type: "textarea", placeholder: "Competitor sites on Baidu…" },
    ],
    outputInstructions: `Produce a Baidu SEO strategy with:
1. **Baidu Readiness Audit** — ICP status, hosting requirements, technical compliance
2. **Chinese Keyword Research** — High-value keywords with search volume and competition
3. **Content Localization Plan** — Adapting content for Chinese users (not just translation)
4. **On-Page Optimization** — Title, description, meta tags, structured data for Baidu
5. **Baidu Ecosystem Integration** — Baidu Baike, Zhidao, Tieba, Baijiahao strategy
6. **Mobile-First Optimization** — MIP pages, mobile indexing requirements
7. **Link Building in China** — Chinese backlink strategy and PR opportunities`,
  },
  {
    id: "content-strategy",
    title: "Content Marketing Strategy",
    description: "Full content strategy with editorial calendar, brand storytelling, and multi-platform distribution.",
    category: "seo-content",
    agents: ["content-creator.mdc", "visual-storyteller.mdc"],
    autoChain: ["seo-plan", "linkedin-strategy"],
    fields: [
      { id: "business", label: "Business / Brand Description", type: "textarea", placeholder: "Describe your brand, mission, and what you offer…", required: true },
      { id: "audience", label: "Target Audience", type: "textarea", placeholder: "Who are you creating content for?", required: true },
      { id: "goal", label: "Content Goal", type: "select", options: [
        { value: "thought-leadership", label: "Thought Leadership" },
        { value: "lead-gen", label: "Lead Generation" },
        { value: "seo-traffic", label: "SEO / Organic Traffic" },
        { value: "brand-awareness", label: "Brand Awareness" },
        { value: "community", label: "Community Building" },
      ], required: true },
      { id: "channels", label: "Distribution Channels", type: "multiselect", options: [
        { value: "blog", label: "Blog / Website" },
        { value: "newsletter", label: "Email Newsletter" },
        { value: "linkedin", label: "LinkedIn" },
        { value: "youtube", label: "YouTube" },
        { value: "podcast", label: "Podcast" },
        { value: "social", label: "Social Media" },
      ] },
      { id: "resources", label: "Team / Resources", type: "textarea", placeholder: "What resources do you have? Writers, designers, video…" },
    ],
    outputInstructions: `Produce a content marketing strategy with:
1. **Content Strategy Overview** — Positioning, voice, key themes
2. **Content Pillars** — 3-5 core topic areas with rationale
3. **Editorial Calendar** — 8-week plan with content types, topics, channels
4. **Content Formats & Templates** — Specific formats for each channel
5. **Visual & Brand Guidelines** — Tone, imagery direction, style notes
6. **Distribution Plan** — How to repurpose and distribute across channels
7. **Measurement Framework** — KPIs per channel and content type`,
  },
  {
    id: "podcast-plan",
    title: "Podcast Strategy",
    description: "Plan your podcast from concept to growth: format, content calendar, and promotion.",
    category: "seo-content",
    agents: ["podcast-strategist.mdc", "content-creator.mdc"],
    autoChain: ["content-strategy", "linkedin-strategy"],
    fields: [
      { id: "topic", label: "Podcast Topic / Niche", type: "textarea", placeholder: "What will your podcast be about?", required: true },
      { id: "audience", label: "Target Audience", type: "textarea", placeholder: "Who is this podcast for?", required: true },
      { id: "format", label: "Preferred Format", type: "select", options: [
        { value: "interview", label: "Interview / Guest-based" },
        { value: "solo", label: "Solo / Monologue" },
        { value: "panel", label: "Panel Discussion" },
        { value: "storytelling", label: "Narrative / Storytelling" },
        { value: "unsure", label: "Not sure yet" },
      ] },
      { id: "frequency", label: "Target Frequency", type: "select", options: [
        { value: "weekly", label: "Weekly" },
        { value: "biweekly", label: "Bi-weekly" },
        { value: "monthly", label: "Monthly" },
      ] },
      { id: "goal", label: "Primary Goal", type: "text", placeholder: "e.g. Build authority, generate leads, grow community…" },
    ],
    outputInstructions: `Produce a podcast strategy with:
1. **Podcast Concept** — Name ideas, positioning, unique angle
2. **Format & Structure** — Episode format, length, segments
3. **Content Plan** — First 12 episodes with topics and potential guests
4. **Production Workflow** — Recording, editing, publishing process
5. **Growth & Promotion Strategy** — How to build an audience
6. **Monetization Ideas** — Sponsorship, premium content, etc.
7. **Launch Plan** — Pre-launch and launch week tactics`,
  },

  // ── Social Media ─────────────────────────────────────────────
  {
    id: "social-launch",
    title: "Social Launch Campaign",
    description: "Plan a multi-channel social media launch with posts, cadence, and experiment ideas.",
    category: "social-media",
    agents: ["growth-hacker.mdc", "social-media-strategist.mdc"],
    autoChain: ["ad-creative", "tiktok-strategy"],
    fields: [
      { id: "product", label: "Product / Feature Description", type: "textarea", placeholder: "What are you launching? Key features and benefits…", required: true },
      { id: "launchDate", label: "Launch Date / Window", type: "text", placeholder: "e.g. April 15, 2026 or Q2 2026" },
      { id: "channels", label: "Channels", type: "multiselect", options: [
        { value: "x", label: "X (Twitter)" },
        { value: "linkedin", label: "LinkedIn" },
        { value: "tiktok", label: "TikTok" },
        { value: "instagram", label: "Instagram" },
        { value: "reddit", label: "Reddit" },
        { value: "youtube", label: "YouTube" },
      ], required: true },
      { id: "goal", label: "Primary Goal", type: "select", options: [
        { value: "leads", label: "Leads / Signups" },
        { value: "sales", label: "Sales" },
        { value: "awareness", label: "Brand Awareness" },
        { value: "downloads", label: "App Downloads" },
      ], required: true },
      { id: "audience", label: "Target Audience", type: "textarea", placeholder: "Who is this launch targeting?" },
    ],
    outputInstructions: `Produce a social launch campaign plan with:
1. **Campaign Narrative** — The story arc and key messages
2. **Pre-Launch Phase** — Teaser content and build-up tactics (2 weeks before)
3. **Launch Day Plan** — Hour-by-hour content schedule
4. **Post-Launch Phase** — Sustain content for 2 weeks after
5. **Channel-Specific Posts** — 3-5 ready-to-use posts per selected channel
6. **Growth Experiments** — 5 experiment ideas with hypotheses and success metrics
7. **KPIs & Tracking** — What to measure and target numbers`,
  },
  {
    id: "linkedin-strategy",
    title: "LinkedIn Content Strategy",
    description: "Build thought leadership and professional engagement on LinkedIn.",
    category: "social-media",
    agents: ["linkedin-content-creator.mdc", "social-media-strategist.mdc"],
    autoChain: ["content-strategy", "outbound-strategy"],
    fields: [
      { id: "profile", label: "Your Role / Company", type: "textarea", placeholder: "Describe yourself or your company and what you want to be known for…", required: true },
      { id: "audience", label: "Target Audience on LinkedIn", type: "textarea", placeholder: "Who do you want to reach? Job titles, industries…", required: true },
      { id: "goal", label: "Primary Goal", type: "select", options: [
        { value: "thought-leadership", label: "Thought Leadership" },
        { value: "lead-gen", label: "Lead Generation" },
        { value: "recruiting", label: "Recruiting / Employer Brand" },
        { value: "networking", label: "Networking / Partnerships" },
      ], required: true },
      { id: "frequency", label: "Posting Frequency", type: "select", options: [
        { value: "daily", label: "Daily" },
        { value: "3x-week", label: "3x per week" },
        { value: "weekly", label: "Weekly" },
      ] },
      { id: "topics", label: "Key Topics / Expertise Areas", type: "textarea", placeholder: "What topics do you want to post about?" },
    ],
    outputInstructions: `Produce a LinkedIn content strategy with:
1. **Profile Optimization** — Headline, about section, and featured content recommendations
2. **Content Pillars** — 3-5 recurring themes
3. **Content Calendar** — 4-week posting plan with specific post ideas
4. **Post Templates** — 5 ready-to-customize post templates (hook, body, CTA)
5. **Engagement Strategy** — How to comment, engage, and grow reach
6. **Growth Tactics** — Connection strategy, hashtags, LinkedIn features to use
7. **Metrics to Track** — Weekly KPIs`,
  },
  {
    id: "tiktok-strategy",
    title: "TikTok Content Strategy",
    description: "Viral content strategy optimized for TikTok's algorithm and community dynamics.",
    category: "social-media",
    agents: ["tiktok-strategist.mdc", "carousel-growth-engine.mdc"],
    autoChain: ["instagram-strategy", "ad-creative"],
    fields: [
      { id: "brand", label: "Brand / Creator Description", type: "textarea", placeholder: "Describe your brand or creator persona…", required: true },
      { id: "niche", label: "Content Niche", type: "text", placeholder: "e.g. Fitness, SaaS, Beauty, Food, Education…", required: true },
      { id: "audience", label: "Target Audience", type: "textarea", placeholder: "Age group, interests, what they watch on TikTok…" },
      { id: "goal", label: "Goal", type: "select", options: [
        { value: "followers", label: "Grow Followers" },
        { value: "sales", label: "Drive Sales / Traffic" },
        { value: "awareness", label: "Brand Awareness" },
        { value: "community", label: "Build Community" },
      ], required: true },
      { id: "resources", label: "Content Resources", type: "textarea", placeholder: "Camera setup, editing tools, team…" },
    ],
    outputInstructions: `Produce a TikTok strategy with:
1. **Account Positioning** — Niche, persona, unique angle
2. **Content Pillars** — 3-5 recurring content types
3. **Algorithm Optimization** — Posting times, hooks, retention tactics
4. **30-Day Content Calendar** — 20+ video ideas with hooks and formats
5. **Trending Audio & Format Strategy** — How to ride trends while staying on-brand
6. **Carousel / Multi-Format Strategy** — Using carousels, slideshows, series
7. **Growth Playbook** — Collab tactics, hashtag strategy, engagement loops
8. **Metrics & Milestones** — What to track weekly`,
  },
  {
    id: "instagram-strategy",
    title: "Instagram Content Strategy",
    description: "Visual storytelling strategy for Instagram with multi-format content and community building.",
    category: "social-media",
    agents: ["instagram-curator.mdc", "visual-storyteller.mdc"],
    autoChain: ["tiktok-strategy", "ai-images"],
    fields: [
      { id: "brand", label: "Brand / Account Description", type: "textarea", placeholder: "Describe your brand and visual identity…", required: true },
      { id: "audience", label: "Target Audience", type: "textarea", placeholder: "Who do you want to reach on Instagram?", required: true },
      { id: "goal", label: "Primary Goal", type: "select", options: [
        { value: "engagement", label: "Engagement & Community" },
        { value: "sales", label: "Sales / E-Commerce" },
        { value: "awareness", label: "Brand Awareness" },
        { value: "traffic", label: "Website Traffic" },
      ], required: true },
      { id: "aesthetic", label: "Visual Aesthetic", type: "text", placeholder: "e.g. Minimalist, Bold & Colorful, Dark & Moody…" },
      { id: "formats", label: "Preferred Formats", type: "multiselect", options: [
        { value: "reels", label: "Reels" },
        { value: "carousels", label: "Carousels" },
        { value: "stories", label: "Stories" },
        { value: "feed", label: "Feed Posts" },
        { value: "live", label: "Live" },
      ] },
    ],
    outputInstructions: `Produce an Instagram content strategy with:
1. **Profile Optimization** — Bio, highlights, link-in-bio setup
2. **Visual Brand Guide** — Color palette, filters, layout patterns
3. **Content Pillars** — 3-5 recurring themes with format pairings
4. **4-Week Content Calendar** — Posts, reels, stories with captions
5. **Reels Strategy** — Hook formulas, trending formats, posting cadence
6. **Community Building** — Engagement tactics, DM strategy, UGC
7. **Growth Tactics** — Hashtag strategy, collaborations, features to leverage`,
  },
  {
    id: "twitter-strategy",
    title: "X (Twitter) Strategy",
    description: "Build thought leadership, real-time engagement, and community growth on X.",
    category: "social-media",
    agents: ["twitter-engager.mdc", "social-media-strategist.mdc"],
    autoChain: ["linkedin-strategy", "content-strategy"],
    fields: [
      { id: "profile", label: "Your Profile / Brand", type: "textarea", placeholder: "Who are you on X? What's your niche?", required: true },
      { id: "audience", label: "Target Audience", type: "textarea", placeholder: "Who do you want to reach and engage with?" },
      { id: "goal", label: "Primary Goal", type: "select", options: [
        { value: "thought-leadership", label: "Thought Leadership" },
        { value: "community", label: "Community Building" },
        { value: "traffic", label: "Drive Traffic" },
        { value: "brand", label: "Brand Awareness" },
      ], required: true },
      { id: "topics", label: "Key Topics", type: "textarea", placeholder: "What topics do you tweet about?" },
      { id: "frequency", label: "Posting Frequency", type: "select", options: [
        { value: "multiple-daily", label: "Multiple times daily" },
        { value: "daily", label: "Once daily" },
        { value: "few-weekly", label: "A few times per week" },
      ] },
    ],
    outputInstructions: `Produce an X (Twitter) strategy with:
1. **Profile Optimization** — Bio, pinned tweet, banner recommendations
2. **Content Strategy** — Tweet types, thread topics, engagement hooks
3. **4-Week Content Calendar** — Daily tweet ideas with variations
4. **Thread Templates** — 3 ready-to-use thread structures
5. **Engagement Playbook** — Reply strategy, quote tweets, community interaction
6. **Growth Tactics** — How to gain followers organically
7. **Real-Time Strategy** — How to capitalize on trending topics`,
  },
  {
    id: "reddit-strategy",
    title: "Reddit Community Strategy",
    description: "Value-first Reddit marketing for community engagement and long-term growth.",
    category: "social-media",
    agents: ["reddit-community-builder.mdc"],
    autoChain: ["content-strategy", "growth-plan"],
    fields: [
      { id: "business", label: "Business / Product", type: "textarea", placeholder: "What are you promoting?", required: true },
      { id: "subreddits", label: "Target Subreddits", type: "textarea", placeholder: "Which subreddits are your audience in? (or describe your audience and I'll suggest)", required: true },
      { id: "goal", label: "Goal", type: "select", options: [
        { value: "awareness", label: "Brand Awareness" },
        { value: "traffic", label: "Drive Traffic" },
        { value: "community", label: "Build Community / Subreddit" },
        { value: "research", label: "Market Research" },
      ], required: true },
    ],
    outputInstructions: `Produce a Reddit strategy with:
1. **Subreddit Analysis** — Best subreddits to engage in, their rules and culture
2. **Content Strategy** — Value-first posting approach, avoiding self-promotion pitfalls
3. **Post Templates** — 5 post ideas that provide genuine value
4. **Comment Strategy** — How to helpfully engage in discussions
5. **Community Building** — If creating a subreddit: setup, rules, growth plan
6. **Do's and Don'ts** — Reddit-specific etiquette for marketers`,
  },

  // ── Growth & Strategy ────────────────────────────────────────
  {
    id: "growth-plan",
    title: "Growth Strategy & Experiments",
    description: "Data-driven growth plan with viral loops, funnel optimization, and experiment roadmap.",
    category: "growth-strategy",
    agents: ["growth-hacker.mdc", "experiment-tracker.mdc"],
    autoChain: ["ab-testing", "outbound-strategy"],
    fields: [
      { id: "business", label: "Business Description", type: "textarea", placeholder: "What's your product/service and current stage?", required: true },
      { id: "metrics", label: "Current Key Metrics", type: "textarea", placeholder: "e.g. 1000 users, 5% conversion, $50 CAC…" },
      { id: "goal", label: "Growth Goal", type: "textarea", placeholder: "e.g. 10x users in 6 months, reduce CAC by 50%…", required: true },
      { id: "channels", label: "Current Channels", type: "textarea", placeholder: "What acquisition channels are you using today?" },
      { id: "budget", label: "Monthly Growth Budget ($)", type: "number", placeholder: "e.g. 5000" },
    ],
    outputInstructions: `Produce a growth strategy with:
1. **Growth Assessment** — Current state, bottlenecks, opportunities
2. **North Star Metric** — What to optimize for and why
3. **Growth Model** — Funnel stages with target metrics
4. **Channel Strategy** — Top 3 channels to double down on, with tactics
5. **Viral / Referral Ideas** — 3 viral loop or referral program concepts
6. **Experiment Roadmap** — 10 experiments for the next 30 days with hypotheses, metrics, and effort estimates
7. **90-Day Milestones** — Week-by-week targets`,
  },
  {
    id: "brand-strategy",
    title: "Brand Strategy & Guidelines",
    description: "Define your brand identity, positioning, and guidelines for consistency.",
    category: "growth-strategy",
    agents: ["brand-guardian.mdc"],
    autoChain: ["content-strategy", "ad-creative"],
    fields: [
      { id: "business", label: "Business Description", type: "textarea", placeholder: "What does your company do?", required: true },
      { id: "audience", label: "Target Audience", type: "textarea", placeholder: "Who are your customers?", required: true },
      { id: "competitors", label: "Main Competitors", type: "textarea", placeholder: "Who do you compete with?" },
      { id: "values", label: "Core Values", type: "textarea", placeholder: "What does your brand stand for?" },
      { id: "personality", label: "Brand Personality", type: "select", options: [
        { value: "professional", label: "Professional & Trustworthy" },
        { value: "playful", label: "Playful & Fun" },
        { value: "bold", label: "Bold & Disruptive" },
        { value: "luxury", label: "Premium & Luxurious" },
        { value: "friendly", label: "Friendly & Approachable" },
      ] },
    ],
    outputInstructions: `Produce a brand strategy document with:
1. **Brand Positioning** — Positioning statement, unique value proposition
2. **Brand Personality** — Voice, tone, character traits
3. **Messaging Framework** — Tagline ideas, elevator pitches, key messages
4. **Visual Direction** — Color palette suggestions, typography, imagery style
5. **Brand Do's & Don'ts** — Consistency guidelines
6. **Competitive Differentiation** — How to stand out
7. **Application Examples** — How the brand shows up across channels`,
  },
  {
    id: "market-trends",
    title: "Market & Trend Research",
    description: "Competitive intelligence, trend analysis, and opportunity assessment for your market.",
    category: "growth-strategy",
    agents: ["trend-researcher.mdc"],
    autoChain: ["growth-plan", "brand-strategy"],
    fields: [
      { id: "industry", label: "Industry / Market", type: "textarea", placeholder: "What industry or market are you in?", required: true },
      { id: "business", label: "Your Business / Product", type: "textarea", placeholder: "Describe your offering…", required: true },
      { id: "competitors", label: "Known Competitors", type: "textarea", placeholder: "List competitors you know about…" },
      { id: "questions", label: "Specific Questions", type: "textarea", placeholder: "What do you want to know? e.g. emerging trends, new channels, competitor moves…" },
    ],
    outputInstructions: `Produce a market intelligence report with:
1. **Market Overview** — Size, growth, key dynamics
2. **Trend Analysis** — Top 5 trends shaping the market
3. **Competitive Landscape** — Key players, their strategies, strengths/weaknesses
4. **Opportunity Map** — Gaps and underserved segments
5. **Threat Assessment** — Risks and disruption vectors
6. **Recommendations** — Strategic moves to capitalize on findings`,
  },
  {
    id: "healthcare-compliance",
    title: "Healthcare Marketing Compliance",
    description: "Ensure marketing materials comply with healthcare advertising regulations and patient privacy requirements.",
    category: "growth-strategy",
    agents: ["healthcare-marketing-compliance-specialist.mdc"],
    autoChain: ["brand-strategy", "content-strategy"],
    fields: [
      { id: "business", label: "Healthcare Business Description", type: "textarea", placeholder: "Describe your healthcare product/service…", required: true },
      { id: "materials", label: "Marketing Materials to Review", type: "textarea", placeholder: "Describe the ads, content, or campaigns that need compliance review…", required: true },
      { id: "markets", label: "Target Markets", type: "multiselect", options: [
        { value: "china", label: "China" },
        { value: "us", label: "United States" },
        { value: "eu", label: "European Union" },
        { value: "global", label: "Global" },
      ], required: true },
      { id: "category", label: "Product Category", type: "select", options: [
        { value: "pharma", label: "Pharmaceuticals" },
        { value: "devices", label: "Medical Devices" },
        { value: "aesthetics", label: "Medical Aesthetics" },
        { value: "supplements", label: "Health Supplements" },
        { value: "telehealth", label: "Internet Healthcare" },
      ], required: true },
    ],
    outputInstructions: `Produce a healthcare marketing compliance review with:
1. **Regulatory Summary** — Applicable laws and regulations
2. **Compliance Audit** — Line-by-line review of submitted materials with risk flags
3. **Required Disclaimers** — Specific legal language needed
4. **Platform-Specific Rules** — Compliance requirements per advertising platform
5. **Risk Assessment** — High/Medium/Low risk areas
6. **Remediation Plan** — What to change and approved language alternatives
7. **Ongoing Compliance Checklist** — Processes to maintain compliance`,
  },

  // ── Analytics & Reporting ────────────────────────────────────
  {
    id: "analytics-dashboard",
    title: "Analytics & KPI Dashboard Plan",
    description: "Design your marketing analytics dashboard with the right KPIs, data sources, and visualizations.",
    category: "analytics",
    agents: ["analytics-reporter.mdc"],
    autoChain: ["tracking-setup", "ab-testing"],
    fields: [
      { id: "business", label: "Business Type", type: "textarea", placeholder: "What kind of business? e.g. SaaS, E-Commerce, Agency…", required: true },
      { id: "channels", label: "Marketing Channels in Use", type: "multiselect", options: [
        { value: "paid-search", label: "Paid Search" },
        { value: "paid-social", label: "Paid Social" },
        { value: "seo", label: "SEO / Organic" },
        { value: "email", label: "Email Marketing" },
        { value: "social", label: "Organic Social" },
        { value: "content", label: "Content Marketing" },
        { value: "affiliate", label: "Affiliate / Referral" },
      ], required: true },
      { id: "tools", label: "Analytics Tools", type: "textarea", placeholder: "e.g. GA4, Looker Studio, HubSpot, Shopify Analytics…" },
      { id: "stakeholders", label: "Who Will See This?", type: "select", options: [
        { value: "ceo", label: "CEO / Executive" },
        { value: "marketing-lead", label: "Marketing Director" },
        { value: "team", label: "Marketing Team" },
        { value: "client", label: "Client / External" },
      ] },
    ],
    outputInstructions: `Produce an analytics dashboard plan with:
1. **KPI Framework** — Top-level metrics, channel metrics, campaign metrics
2. **Dashboard Layout** — Recommended sections and visualizations
3. **Data Sources & Connections** — What to connect and how
4. **Reporting Cadence** — Daily, weekly, monthly reports and what each covers
5. **Alert Rules** — What should trigger automated alerts
6. **Attribution Model** — Recommended model and why
7. **Template Specifications** — Specific charts, filters, and date ranges`,
  },
  {
    id: "ab-testing",
    title: "A/B Testing & Experiment Plan",
    description: "Design rigorous marketing experiments with proper statistical methodology.",
    category: "analytics",
    agents: ["experiment-tracker.mdc"],
    autoChain: ["analytics-dashboard", "growth-plan"],
    fields: [
      { id: "area", label: "What Are You Testing?", type: "select", options: [
        { value: "landing-page", label: "Landing Page" },
        { value: "email", label: "Email Campaigns" },
        { value: "ads", label: "Ad Creative / Copy" },
        { value: "pricing", label: "Pricing / Offers" },
        { value: "onboarding", label: "Onboarding Flow" },
        { value: "other", label: "Other" },
      ], required: true },
      { id: "hypothesis", label: "What Do You Think Will Work Better?", type: "textarea", placeholder: "Describe your hypothesis or idea…", required: true },
      { id: "traffic", label: "Available Traffic / Volume", type: "text", placeholder: "e.g. 10,000 visitors/month, 5,000 emails/week" },
      { id: "metric", label: "Primary Success Metric", type: "text", placeholder: "e.g. Conversion rate, CTR, Revenue per visitor" },
    ],
    outputInstructions: `Produce an experiment plan with:
1. **Hypothesis Statement** — Formal "If we…, then… because…" format
2. **Experiment Design** — Control vs variant, what changes
3. **Sample Size & Duration** — How long to run and minimum sample needed
4. **Success Criteria** — Primary metric, minimum detectable effect, significance level
5. **Implementation Plan** — Technical setup steps
6. **Risk Mitigation** — What could go wrong and how to handle it
7. **Analysis Plan** — How to interpret results
8. **Follow-Up Experiments** — What to test next based on possible outcomes`,
  },

  // ── Creative & Copy ──────────────────────────────────────────
  {
    id: "ad-creative",
    title: "Ad Creative Generator",
    description: "Generate multiple ad copy variants, hooks, CTAs, and video scripts for any platform.",
    category: "creative",
    agents: ["ad-creative-strategist.mdc", "short-video-editing-coach.mdc"],
    autoChain: ["ai-images", "paid-social-strategy"],
    fields: [
      { id: "product", label: "Product / Service Description", type: "textarea", placeholder: "What are you advertising?", required: true },
      { id: "audience", label: "Target Audience", type: "textarea", placeholder: "Who is this ad for?", required: true },
      { id: "platform", label: "Platform", type: "multiselect", options: [
        { value: "google-search", label: "Google Search Ads" },
        { value: "google-display", label: "Google Display" },
        { value: "meta", label: "Meta (Facebook/Instagram)" },
        { value: "tiktok", label: "TikTok" },
        { value: "linkedin", label: "LinkedIn" },
        { value: "youtube", label: "YouTube" },
      ], required: true },
      { id: "tone", label: "Tone", type: "select", options: [
        { value: "professional", label: "Professional" },
        { value: "playful", label: "Playful / Fun" },
        { value: "bold", label: "Bold / Provocative" },
        { value: "empathetic", label: "Empathetic / Warm" },
        { value: "urgent", label: "Urgent / FOMO" },
      ], required: true },
      { id: "offer", label: "Offer / Promotion (if any)", type: "text", placeholder: "e.g. 20% off, free trial, free shipping…" },
      { id: "cta", label: "Desired Call to Action", type: "text", placeholder: "e.g. Shop Now, Sign Up, Learn More…" },
    ],
    outputInstructions: `Produce ad creative with:
1. **Creative Strategy** — Overall approach, key messages, emotional hooks
2. **Text Ad Variants** — For each platform selected: 5 headline + description combos
3. **Hook Variations** — 10 different opening hooks (for social/video)
4. **CTA Variations** — 5 call-to-action options
5. **Video Script Outlines** — If video platforms selected: 2 script outlines (15s and 30s) with hook, body, CTA, and shot suggestions
6. **A/B Testing Suggestions** — What to test first
7. **Platform-Specific Tips** — Character limits, best practices per platform`,
  },
  {
    id: "ai-images",
    title: "AI Image Prompt Generator",
    description: "Generate detailed prompts for AI image tools (Midjourney, DALL-E, etc.) for marketing visuals.",
    category: "creative",
    agents: ["image-prompt-engineer.mdc", "inclusive-visuals-specialist.mdc"],
    autoChain: ["ad-creative", "instagram-strategy"],
    fields: [
      { id: "purpose", label: "What Are the Images For?", type: "select", options: [
        { value: "social", label: "Social Media Posts" },
        { value: "ads", label: "Ad Creatives" },
        { value: "blog", label: "Blog / Article Headers" },
        { value: "product", label: "Product Photography" },
        { value: "brand", label: "Brand Assets" },
      ], required: true },
      { id: "description", label: "Scene / Subject Description", type: "textarea", placeholder: "Describe what you want to see in the images…", required: true },
      { id: "style", label: "Visual Style", type: "select", options: [
        { value: "photo-realistic", label: "Photo-Realistic" },
        { value: "illustration", label: "Illustration / Vector" },
        { value: "3d", label: "3D Render" },
        { value: "minimal", label: "Minimal / Flat" },
        { value: "editorial", label: "Editorial / Magazine" },
      ] },
      { id: "brand", label: "Brand Colors / Style Notes", type: "textarea", placeholder: "Any brand colors, moods, or style preferences…" },
      { id: "quantity", label: "How Many Variations?", type: "select", options: [
        { value: "3", label: "3 variations" },
        { value: "5", label: "5 variations" },
        { value: "10", label: "10 variations" },
      ] },
    ],
    outputInstructions: `Produce AI image prompts with:
1. **Brief Overview** — Creative direction and rationale
2. **Image Prompts** — For each variation: full prompt text optimized for AI image generators
3. **Negative Prompts** — What to exclude
4. **Technical Settings** — Recommended aspect ratios, style parameters, model suggestions
5. **Usage Notes** — How to use each image in your marketing
6. **Inclusivity Checklist** — Representation and cultural sensitivity notes`,
  },

  // ── E-Commerce ───────────────────────────────────────────────
  {
    id: "ecommerce-strategy",
    title: "E-Commerce Marketing Strategy",
    description: "Cross-border or domestic e-commerce strategy for Amazon, Shopify, and marketplaces.",
    category: "ecommerce",
    agents: ["cross-border-e-commerce-specialist.mdc", "app-store-optimizer.mdc"],
    autoChain: ["china-ecommerce", "ad-creative"],
    fields: [
      { id: "product", label: "Product(s) Description", type: "textarea", placeholder: "What are you selling?", required: true },
      { id: "platforms", label: "Sales Platforms", type: "multiselect", options: [
        { value: "amazon", label: "Amazon" },
        { value: "shopify", label: "Shopify / DTC" },
        { value: "shopee", label: "Shopee" },
        { value: "lazada", label: "Lazada" },
        { value: "tiktok-shop", label: "TikTok Shop" },
        { value: "other", label: "Other" },
      ], required: true },
      { id: "markets", label: "Target Markets", type: "textarea", placeholder: "Which countries / regions?", required: true },
      { id: "budget", label: "Monthly Marketing Budget ($)", type: "number", placeholder: "e.g. 5000" },
      { id: "stage", label: "Current Stage", type: "select", options: [
        { value: "new", label: "Brand New — Just Starting" },
        { value: "early", label: "Some Sales — Scaling Up" },
        { value: "established", label: "Established — Optimizing" },
      ] },
    ],
    outputInstructions: `Produce an e-commerce marketing strategy with:
1. **Market Entry / Growth Strategy** — Approach for each market
2. **Platform Optimization** — Listing optimization, SEO, A+ content
3. **Advertising Plan** — Sponsored products, display, off-platform traffic
4. **Pricing Strategy** — Competitive pricing, promotions, bundles
5. **Logistics & Fulfillment Notes** — Key considerations
6. **Growth Tactics** — Reviews, influencers, seasonal campaigns
7. **KPIs & Milestones** — Monthly targets`,
  },

  // ── Sales & Outbound ─────────────────────────────────────────
  {
    id: "outbound-strategy",
    title: "Outbound Sales & Prospecting",
    description: "Signal-based outbound strategy with multi-channel prospecting sequences.",
    category: "sales",
    agents: ["outbound-strategist.mdc"],
    autoChain: ["deal-strategy", "linkedin-strategy"],
    fields: [
      { id: "product", label: "Product / Service", type: "textarea", placeholder: "What are you selling?", required: true },
      { id: "icp", label: "Ideal Customer Profile", type: "textarea", placeholder: "Company size, industry, job titles, pain points…", required: true },
      { id: "channels", label: "Outbound Channels", type: "multiselect", options: [
        { value: "email", label: "Cold Email" },
        { value: "linkedin", label: "LinkedIn Outreach" },
        { value: "phone", label: "Cold Calling" },
        { value: "social", label: "Social Selling" },
      ] },
      { id: "volume", label: "Target Volume", type: "text", placeholder: "e.g. 100 prospects/week" },
    ],
    outputInstructions: `Produce an outbound strategy with:
1. **ICP Refinement** — Detailed ideal customer profile with signals
2. **Prospecting Playbook** — Where and how to find prospects
3. **Multi-Channel Sequences** — 3 outbound sequences (5-7 touches each) with email/message templates
4. **Personalization Framework** — How to personalize at scale
5. **Objection Handling** — Common objections and responses
6. **Metrics & Targets** — Response rates, meeting rates, pipeline targets`,
  },
  {
    id: "deal-strategy",
    title: "Deal Strategy & Win Planning",
    description: "MEDDPICC qualification, competitive positioning, and win planning for complex B2B deals.",
    category: "sales",
    agents: ["deal-strategist.mdc", "sales-engineer.mdc"],
    autoChain: ["proposal-builder", "account-strategy"],
    fields: [
      { id: "deal", label: "Deal / Opportunity Description", type: "textarea", placeholder: "Describe the deal — company, product, stage, size…", required: true },
      { id: "stakeholders", label: "Key Stakeholders", type: "textarea", placeholder: "Who are the decision makers and influencers?", required: true },
      { id: "competition", label: "Known Competition", type: "textarea", placeholder: "Who else is in the deal?" },
      { id: "stage", label: "Current Stage", type: "select", options: [
        { value: "discovery", label: "Discovery / Qualification" },
        { value: "demo", label: "Demo / POC" },
        { value: "proposal", label: "Proposal / Negotiation" },
        { value: "closing", label: "Closing" },
      ], required: true },
      { id: "challenges", label: "Deal Challenges", type: "textarea", placeholder: "What's blocking progress? Objections, concerns…" },
    ],
    outputInstructions: `Produce a deal strategy with:
1. **MEDDPICC Qualification** — Score each element with specific findings
2. **Stakeholder Map** — Power/influence matrix with engagement plan per person
3. **Competitive Battle Plan** — Positioning against each competitor, landmines to set
4. **Value Story** — Business case narrative tailored to this buyer
5. **Risk Assessment** — Deal risks with mitigation strategies
6. **Next Steps Playbook** — Concrete actions to advance the deal
7. **Win Plan Timeline** — Week-by-week path to close`,
  },
  {
    id: "proposal-builder",
    title: "Proposal & RFP Strategy",
    description: "Transform RFPs and sales opportunities into compelling win narratives.",
    category: "sales",
    agents: ["proposal-strategist.mdc"],
    autoChain: ["deal-strategy", "account-strategy"],
    fields: [
      { id: "opportunity", label: "Opportunity / RFP Description", type: "textarea", placeholder: "Describe the RFP or sales opportunity…", required: true },
      { id: "solution", label: "Your Solution / Offering", type: "textarea", placeholder: "What are you proposing?", required: true },
      { id: "buyer", label: "Buyer / Client Description", type: "textarea", placeholder: "Who is the buyer? Their needs, priorities, pain points…", required: true },
      { id: "competition", label: "Expected Competition", type: "textarea", placeholder: "Who else is likely bidding?" },
      { id: "differentiators", label: "Key Differentiators", type: "textarea", placeholder: "What makes your offering unique?" },
    ],
    outputInstructions: `Produce a proposal strategy with:
1. **Win Themes** — 3-5 compelling themes that differentiate your proposal
2. **Executive Summary Draft** — Ready-to-use executive summary (1 page)
3. **Competitive Positioning** — How to position against likely competitors
4. **Solution Narrative** — Story-driven solution description that connects features to outcomes
5. **Proof Points** — Case studies, metrics, and evidence to include
6. **Risk Mitigation Section** — Addressing buyer concerns proactively
7. **Pricing Strategy** — How to frame pricing for maximum perceived value`,
  },
  {
    id: "account-strategy",
    title: "Account Strategy & Expansion",
    description: "Post-sale account strategy for land-and-expand, stakeholder mapping, and net revenue retention.",
    category: "sales",
    agents: ["account-strategist.mdc"],
    autoChain: ["deal-strategy", "outbound-strategy"],
    fields: [
      { id: "account", label: "Account / Client Description", type: "textarea", placeholder: "Describe the account — company, industry, current relationship…", required: true },
      { id: "revenue", label: "Current Revenue / Contract", type: "text", placeholder: "e.g. $50K ARR, 12-month contract" },
      { id: "goal", label: "Expansion Goal", type: "select", options: [
        { value: "upsell", label: "Upsell — More of Same Product" },
        { value: "cross-sell", label: "Cross-sell — New Products" },
        { value: "expand", label: "Expand — New Departments/Teams" },
        { value: "retain", label: "Retention — At Risk" },
      ], required: true },
      { id: "stakeholders", label: "Key Stakeholders", type: "textarea", placeholder: "Who do you know? Who do you need to reach?" },
      { id: "challenges", label: "Account Challenges", type: "textarea", placeholder: "Any risks, competitor threats, low adoption areas…" },
    ],
    outputInstructions: `Produce an account strategy with:
1. **Account Health Assessment** — Current state, usage, satisfaction signals
2. **Stakeholder Map** — Key contacts with influence/power ratings and engagement plan
3. **Expansion Opportunities** — Specific upsell/cross-sell paths with revenue estimates
4. **QBR Strategy** — How to structure quarterly business reviews for value reinforcement
5. **Risk Mitigation** — Churn risks and prevention tactics
6. **12-Month Account Plan** — Quarter-by-quarter goals and actions
7. **Success Metrics** — NRR, adoption, and expansion KPIs`,
  },
  {
    id: "sales-coaching",
    title: "Sales Coaching & Rep Development",
    description: "Rep development plans, call coaching, pipeline review, and forecast accuracy improvement.",
    category: "sales",
    agents: ["sales-coach.mdc"],
    autoChain: ["deal-strategy", "outbound-strategy"],
    fields: [
      { id: "team", label: "Team / Rep Description", type: "textarea", placeholder: "Describe your sales team or specific rep…", required: true },
      { id: "challenge", label: "Primary Challenge", type: "select", options: [
        { value: "pipeline", label: "Pipeline Generation" },
        { value: "closing", label: "Close Rates" },
        { value: "discovery", label: "Discovery / Qualification" },
        { value: "forecasting", label: "Forecast Accuracy" },
        { value: "onboarding", label: "New Rep Onboarding" },
      ], required: true },
      { id: "metrics", label: "Current Metrics", type: "textarea", placeholder: "Win rate, average deal size, sales cycle length, pipeline coverage…" },
      { id: "methodology", label: "Sales Methodology", type: "select", options: [
        { value: "meddpicc", label: "MEDDPICC" },
        { value: "sandler", label: "Sandler" },
        { value: "challenger", label: "Challenger" },
        { value: "spin", label: "SPIN Selling" },
        { value: "none", label: "No formal methodology" },
      ] },
    ],
    outputInstructions: `Produce a sales coaching plan with:
1. **Skills Assessment** — Strengths and development areas
2. **Coaching Framework** — Structured coaching cadence and format
3. **Call Coaching Guide** — What to listen for, scoring rubric, feedback templates
4. **Pipeline Review Process** — How to run effective pipeline reviews
5. **Development Plan** — 90-day skill development roadmap
6. **Practice Scenarios** — Role-play scenarios for common situations
7. **Metrics Dashboard** — What to track for coaching effectiveness`,
  },
  {
    id: "sales-reporting",
    title: "Sales Data & Reporting",
    description: "Extract and analyze key sales metrics for MTD, YTD, and year-end reporting.",
    category: "sales",
    agents: ["sales-data-extraction-agent.mdc", "analytics-reporter.mdc"],
    autoChain: ["analytics-dashboard", "sales-coaching"],
    fields: [
      { id: "data", label: "Data Sources", type: "textarea", placeholder: "Describe your sales data: CRM, spreadsheets, systems…", required: true },
      { id: "metrics", label: "Key Metrics Needed", type: "multiselect", options: [
        { value: "revenue", label: "Revenue (MTD/YTD)" },
        { value: "pipeline", label: "Pipeline Value" },
        { value: "win-rate", label: "Win Rate" },
        { value: "cycle-time", label: "Sales Cycle Length" },
        { value: "rep-performance", label: "Rep Performance" },
        { value: "forecast", label: "Forecast Accuracy" },
      ], required: true },
      { id: "period", label: "Reporting Period", type: "select", options: [
        { value: "weekly", label: "Weekly" },
        { value: "monthly", label: "Monthly" },
        { value: "quarterly", label: "Quarterly" },
        { value: "annual", label: "Annual" },
      ], required: true },
      { id: "audience", label: "Report Audience", type: "select", options: [
        { value: "exec", label: "Executive / Board" },
        { value: "sales-leader", label: "Sales Leadership" },
        { value: "team", label: "Sales Team" },
      ] },
    ],
    outputInstructions: `Produce a sales reporting framework with:
1. **Metrics Framework** — KPIs organized by stakeholder level
2. **Dashboard Design** — Layout, charts, and key visualizations
3. **Data Extraction Plan** — How to pull data from each source
4. **Reporting Templates** — Specific report templates for each cadence
5. **Automation Recommendations** — How to automate report generation
6. **Insight Guidelines** — How to turn data into actionable narratives
7. **Forecasting Model** — Weighted pipeline and forecast accuracy methodology`,
  },

  // ── China Marketing ──────────────────────────────────────────
  {
    id: "xiaohongshu-strategy",
    title: "Xiaohongshu (RED) Strategy",
    description: "Content strategy for China's leading lifestyle and shopping platform.",
    category: "china",
    agents: ["xiaohongshu-specialist.mdc"],
    autoChain: ["douyin-strategy", "wechat-strategy"],
    fields: [
      { id: "brand", label: "Brand / Product Description", type: "textarea", placeholder: "Describe your brand and products…", required: true },
      { id: "audience", label: "Target Audience", type: "textarea", placeholder: "Demographics, lifestyle, interests…", required: true },
      { id: "goal", label: "Goal", type: "select", options: [
        { value: "awareness", label: "Brand Awareness" },
        { value: "sales", label: "Drive Sales" },
        { value: "kol", label: "KOL / Influencer Seeding" },
      ], required: true },
      { id: "budget", label: "Monthly Budget (RMB)", type: "number", placeholder: "e.g. 50000" },
    ],
    outputInstructions: `Produce a Xiaohongshu strategy with:
1. **Platform Overview** — Key features, algorithm, user behavior
2. **Account Setup & Optimization** — Profile, content pillars
3. **Content Strategy** — Post types, formats, frequency
4. **KOL/KOC Strategy** — Influencer tiers, collaboration models
5. **Paid Promotion Plan** — Spotlight ads, search ads
6. **Community Engagement** — Comment strategy, user interaction
7. **Performance Metrics** — What to track and benchmark`,
  },
  {
    id: "douyin-strategy",
    title: "Douyin Strategy",
    description: "Short-video and livestream commerce strategy for China's TikTok.",
    category: "china",
    agents: ["douyin-strategist.mdc", "livestream-commerce-coach.mdc"],
    autoChain: ["kuaishou-strategy", "china-ecommerce"],
    fields: [
      { id: "brand", label: "Brand / Product Description", type: "textarea", placeholder: "What are you promoting?", required: true },
      { id: "category", label: "Product Category", type: "text", placeholder: "e.g. Beauty, Fashion, Food, Tech…", required: true },
      { id: "goal", label: "Primary Goal", type: "select", options: [
        { value: "awareness", label: "Brand Awareness" },
        { value: "ecommerce", label: "Douyin E-Commerce Sales" },
        { value: "livestream", label: "Livestream Commerce" },
        { value: "traffic", label: "Traffic to External Store" },
      ], required: true },
      { id: "budget", label: "Monthly Budget (RMB)", type: "number", placeholder: "e.g. 100000" },
    ],
    outputInstructions: `Produce a Douyin strategy with:
1. **Account Matrix** — Brand account, talent accounts, matrix approach
2. **Short Video Strategy** — Content types, hooks, algorithm optimization
3. **Livestream Plan** — Room setup, host style, product sequencing, script outline
4. **Paid Traffic** — Dou+, qianchuan, Ocean Engine strategy
5. **E-Commerce Integration** — Douyin Shop setup, product cards, conversion funnels
6. **KOL Partnership Plan** — Star map, influencer tiers, collaboration models
7. **Monthly Calendar & KPIs** — Content calendar with targets`,
  },
  {
    id: "wechat-strategy",
    title: "WeChat Strategy",
    description: "WeChat Official Account, Mini Program, and private domain strategy.",
    category: "china",
    agents: ["wechat-official-account-manager.mdc", "private-domain-operator.mdc"],
    autoChain: ["wechat-mini-program", "xiaohongshu-strategy"],
    fields: [
      { id: "brand", label: "Brand / Business Description", type: "textarea", placeholder: "Describe your business in China…", required: true },
      { id: "goal", label: "Primary Goal", type: "select", options: [
        { value: "subscribers", label: "Grow Subscribers" },
        { value: "sales", label: "Drive WeChat Sales" },
        { value: "crm", label: "CRM / Private Domain" },
        { value: "service", label: "Customer Service" },
      ], required: true },
      { id: "current", label: "Current WeChat Presence", type: "textarea", placeholder: "Do you have an account already? How many followers?" },
      { id: "features", label: "Features Needed", type: "multiselect", options: [
        { value: "oa", label: "Official Account" },
        { value: "miniprogram", label: "Mini Program" },
        { value: "wecom", label: "WeCom / Enterprise WeChat" },
        { value: "channels", label: "WeChat Channels (Video)" },
      ] },
    ],
    outputInstructions: `Produce a WeChat strategy with:
1. **Account Architecture** — OA type, naming, verification
2. **Content Strategy** — Article types, push frequency, content pillars
3. **Mini Program Plan** — Features, user flow, integration with OA
4. **Private Domain Strategy** — WeCom groups, SCRM, lifecycle management
5. **WeChat Channels (Video)** — Short video strategy for WeChat ecosystem
6. **Growth Tactics** — Follower acquisition, cross-platform traffic
7. **Automation & Tools** — Recommended tools and workflows`,
  },
  {
    id: "wechat-mini-program",
    title: "WeChat Mini Program Strategy",
    description: "Mini Program development strategy with WeChat API integration, payments, and messaging.",
    category: "china",
    agents: ["wechat-mini-program-developer.mdc", "wechat-official-account-manager.mdc"],
    autoChain: ["wechat-strategy", "china-ecommerce"],
    fields: [
      { id: "business", label: "Business / App Description", type: "textarea", placeholder: "What should the Mini Program do?", required: true },
      { id: "type", label: "Mini Program Type", type: "select", options: [
        { value: "ecommerce", label: "E-Commerce Store" },
        { value: "service", label: "Service Booking" },
        { value: "content", label: "Content / Media" },
        { value: "tool", label: "Utility / Tool" },
        { value: "game", label: "Game / Interactive" },
      ], required: true },
      { id: "features", label: "Key Features Needed", type: "multiselect", options: [
        { value: "payment", label: "WeChat Pay Integration" },
        { value: "subscription", label: "Subscription Messaging" },
        { value: "location", label: "Location Services" },
        { value: "social", label: "Social Sharing" },
        { value: "live", label: "Live Streaming" },
      ] },
      { id: "audience", label: "Target Users", type: "textarea", placeholder: "Who will use this Mini Program?" },
    ],
    outputInstructions: `Produce a WeChat Mini Program strategy with:
1. **Product Specification** — Features, user flows, key screens
2. **Technical Architecture** — WXML/WXSS structure, API integrations, data model
3. **WeChat API Strategy** — Which APIs to use and how (login, payment, messaging)
4. **User Acquisition** — How to drive traffic from OA, moments, search
5. **Monetization** — Payment flows, subscription models
6. **Launch Strategy** — Review process, soft launch, marketing push
7. **Analytics & Iteration** — What to measure, A/B testing approach`,
  },
  {
    id: "weibo-strategy",
    title: "Weibo Strategy",
    description: "Weibo operations for trending topics, fan economy, and Chinese social marketing.",
    category: "china",
    agents: ["weibo-strategist.mdc"],
    autoChain: ["xiaohongshu-strategy", "douyin-strategy"],
    fields: [
      { id: "brand", label: "Brand Description", type: "textarea", placeholder: "Describe your brand…", required: true },
      { id: "audience", label: "Target Audience", type: "textarea", placeholder: "Who are you targeting on Weibo?", required: true },
      { id: "goal", label: "Goal", type: "select", options: [
        { value: "awareness", label: "Brand Awareness" },
        { value: "engagement", label: "Fan Engagement" },
        { value: "traffic", label: "Traffic / Conversion" },
        { value: "pr", label: "PR / Crisis Management" },
      ], required: true },
    ],
    outputInstructions: `Produce a Weibo strategy with:
1. **Account Optimization** — Profile, verification, setup
2. **Content Strategy** — Post types, trending topic strategy, multimedia
3. **Fan Economy Tactics** — Super Topics, fan groups, engagement mechanics
4. **KOL Strategy** — Influencer collaboration on Weibo
5. **Paid Promotion** — Fan Headlines, search promotion, display ads
6. **Crisis & PR Playbook** — Monitoring and response protocols
7. **Weekly Content Calendar** — 2-week posting plan`,
  },
  {
    id: "bilibili-strategy",
    title: "Bilibili Content Strategy",
    description: "B站 content strategy for UP主 growth, danmaku culture, and algorithm optimization.",
    category: "china",
    agents: ["bilibili-content-strategist.mdc"],
    autoChain: ["douyin-strategy", "zhihu-strategy"],
    fields: [
      { id: "niche", label: "Content Niche / Category", type: "text", placeholder: "e.g. Tech review, Education, Lifestyle…", required: true },
      { id: "audience", label: "Target Audience", type: "textarea", placeholder: "Who are you creating for?", required: true },
      { id: "goal", label: "Goal", type: "select", options: [
        { value: "followers", label: "Grow UP主 Following" },
        { value: "brand", label: "Brand Marketing" },
        { value: "monetization", label: "Monetization" },
      ], required: true },
      { id: "resources", label: "Production Resources", type: "textarea", placeholder: "Equipment, team, editing capability…" },
    ],
    outputInstructions: `Produce a Bilibili strategy with:
1. **Channel Positioning** — Niche, unique angle, differentiation
2. **Content Strategy** — Video types, series concepts, danmaku engagement
3. **Algorithm Optimization** — Titles, covers, tags, retention tactics
4. **Community Building** — Fan interaction, dynamic posts, live streaming
5. **Monetization Path** — Recharged, partnerships, e-commerce
6. **Production Workflow** — Scripting, filming, editing process
7. **30-Day Content Calendar** — First month video plan`,
  },
  {
    id: "zhihu-strategy",
    title: "Zhihu Strategy",
    description: "Zhihu authority building through Q&A strategy and thought leadership content.",
    category: "china",
    agents: ["zhihu-strategist.mdc"],
    autoChain: ["baidu-seo", "wechat-strategy"],
    fields: [
      { id: "brand", label: "Brand / Expert Description", type: "textarea", placeholder: "What expertise or brand are you promoting?", required: true },
      { id: "topics", label: "Key Topics", type: "textarea", placeholder: "What topics do you want to be known for?", required: true },
      { id: "goal", label: "Goal", type: "select", options: [
        { value: "authority", label: "Thought Leadership / Authority" },
        { value: "traffic", label: "Traffic to Website" },
        { value: "leads", label: "Lead Generation" },
      ], required: true },
    ],
    outputInstructions: `Produce a Zhihu strategy with:
1. **Profile Optimization** — Bio, credentials, topic focus
2. **Q&A Strategy** — How to find and answer high-value questions
3. **Article Strategy** — Zhuanlan column topics and formats
4. **SEO Benefits** — Leveraging Zhihu's search authority
5. **Community Engagement** — Upvote dynamics, comment strategy
6. **Paid Options** — Zhihu+, search ads, display
7. **Content Calendar** — 4-week plan with Q&A targets and articles`,
  },
  {
    id: "kuaishou-strategy",
    title: "Kuaishou Strategy",
    description: "Kuaishou short video and live commerce for grassroots audiences.",
    category: "china",
    agents: ["kuaishou-strategist.mdc"],
    autoChain: ["douyin-strategy", "china-ecommerce"],
    fields: [
      { id: "brand", label: "Brand / Product Description", type: "textarea", placeholder: "What are you promoting?", required: true },
      { id: "audience", label: "Target Audience", type: "textarea", placeholder: "Demographics, tier cities, interests…", required: true },
      { id: "goal", label: "Goal", type: "select", options: [
        { value: "ecommerce", label: "E-Commerce Sales" },
        { value: "awareness", label: "Brand Awareness" },
        { value: "livestream", label: "Live Commerce" },
      ], required: true },
    ],
    outputInstructions: `Produce a Kuaishou strategy with:
1. **Platform Understanding** — User demographics, algorithm, culture differences vs Douyin
2. **Account Strategy** — Setup, positioning, content style
3. **Short Video Plan** — Content types, shooting style, hooks
4. **Live Commerce** — Room setup, product sequencing, interaction tactics
5. **Paid Traffic** — Kuaishou Fensi Tong, Magnetic Engine
6. **KOL Strategy** — Kuaishou-specific influencer collaboration
7. **Monthly Plan & KPIs** — Content calendar with metrics`,
  },
  {
    id: "china-ecommerce",
    title: "China E-Commerce Operations",
    description: "Full operations strategy for Taobao, Tmall, Pinduoduo, JD, and live commerce.",
    category: "china",
    agents: ["china-e-commerce-operator.mdc", "livestream-commerce-coach.mdc"],
    autoChain: ["douyin-strategy", "xiaohongshu-strategy"],
    fields: [
      { id: "product", label: "Product Description", type: "textarea", placeholder: "What products are you selling?", required: true },
      { id: "platforms", label: "Platforms", type: "multiselect", options: [
        { value: "taobao", label: "Taobao" },
        { value: "tmall", label: "Tmall" },
        { value: "pinduoduo", label: "Pinduoduo" },
        { value: "jd", label: "JD.com" },
        { value: "douyin-shop", label: "Douyin Shop" },
      ], required: true },
      { id: "stage", label: "Current Stage", type: "select", options: [
        { value: "new", label: "New to China Market" },
        { value: "early", label: "Existing Store, Early Stage" },
        { value: "scaling", label: "Scaling Up" },
      ], required: true },
      { id: "budget", label: "Monthly Budget (RMB)", type: "number", placeholder: "e.g. 200000" },
    ],
    outputInstructions: `Produce a China e-commerce operations plan with:
1. **Platform Selection Strategy** — Which platforms to prioritize and why
2. **Store Setup & Optimization** — Listing optimization, visual design, pricing
3. **Traffic Strategy** — Platform ads, external traffic
4. **Live Commerce Plan** — Livestream setup, host training, product scheduling
5. **Promotional Calendar** — 618, Double 11, and other key events
6. **Customer Operations** — Reviews, customer service, loyalty programs
7. **Monthly Operations Plan** — Week-by-week activities with KPIs`,
  },
];

export function getTemplate(id: string): TaskTemplate | undefined {
  return TEMPLATES.find((t) => t.id === id);
}

export function getTemplatesByCategory(categoryId: string): TaskTemplate[] {
  return TEMPLATES.filter((t) => t.category === categoryId);
}
