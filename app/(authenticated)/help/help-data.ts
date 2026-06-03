import { BookOpen, Compass, CreditCard, Users, MessageSquare, type LucideIcon } from "lucide-react";

export type HelpCategory = {
  id: string;
  name: string;
  description: string;
  iconName: "BookOpen" | "Compass" | "CreditCard" | "Users" | "MessageSquare";
};

export type HelpArticle = {
  id: string;
  categoryId: string;
  title: string;
  content: string;
  readTime: string;
};

export const HELP_CATEGORIES: HelpCategory[] = [
  {
    id: "getting-started",
    name: "Getting Started",
    description: "Build profiles, link socials, verify reach, and launch your identity.",
    iconName: "BookOpen",
  },
  {
    id: "campaigns",
    name: "Campaigns & Briefs",
    description: "Browse campaign markets, apply to briefs, and submit deliverables.",
    iconName: "Compass",
  },
  {
    id: "payments",
    name: "Payments & Escrow",
    description: "Understand wallet balances, pending escrow, and payout withdraw paths.",
    iconName: "CreditCard",
  },
];

export const HELP_ARTICLES: HelpArticle[] = [
  {
    id: "creator-profile-optimize",
    categoryId: "getting-started",
    title: "Optimizing your Creator Profile for maximum authenticity and collaboration requests",
    content: "To optimize your Creator Profile and increase your chances of landing brand campaigns, follow these step-by-step configurations:\n\n### 1. Accessing Your Profile\nClick on your avatar in the top-right header dropdown and select **View Profile** to open your profile page. You will see your profile page displaying a placeholder avatar with your initials and a dummy cover banner.\n\n### 2. Visual Assets\nHover over the avatar or cover image container and upload a high-quality profile picture and a custom cover image that represents your content aesthetic.\n\n### 3. Details and Bio\nClick the **Edit** button located on the right side (below the Share button) to open the edit pop-up form. Fill in your Bio, Location details, and language preferences. Be sure to toggle your availability status to **Open to Work** so brands know you are actively seeking contracts.\n\n### 4. Activity Feed\nIn the activity feed section, click **Add Post** and share your first update. Brands prefer active profiles that regularly engage with the network.\n\n### 5. Services and Rates\nGo to the Services & Rates card to list what you offer. Click **Add Service** to specify a Package Name, Delivery Duration (in days), Pricing (in ₹/USD), and a list of key features included in the package. Add separate entries for Reels, posts, and integrations.\n\n### 6. Previous Work Highlights (Proof)\nUnder the Proof Highlights section, click **Add Proof** to document past campaigns. Enter a project title, client name, publishing platform, work summary, specific results (views, clicks, engagement lifts), and upload a thumbnail image showing the final post, along with relevant category tags.\n\n### 7. Experience and Career Arc\nUnder Experience, click **Add** to enter your past roles, organization names, dates, locations, and descriptions.\n\n### 8. Education and Credentials\nIn the credentials panel, add your formal education (degree, institution, graduation year) and certifications (cert name, issuer, issue date, and certificate URLs, which can be public shared Google Drive links).\n\n### 9. Toolkit & Quick Fit\nIn the right-hand panel, list the creation tools and software you use, and select your target niches, formats, and working style flags.",
    readTime: "5 min read",
  },
  {
    id: "brand-profile-optimize",
    categoryId: "getting-started",
    title: "Onboarding as a Brand: Setting up and optimizing your Brand Profile",
    content: "Building a credible Brand Profile is essential for attracting high-performing creators. Follow this setup checklist to configure your brand profile on Tierloom:\n\n### 1. Hero Header\nNavigate to your Brand Profile and click the Edit pencil icon to update your Hero section. Upload a square Brand Logo (avatar) and a custom cover banner image. Set your official company name and add a short, engaging tagline descriptor.\n\n### 2. About Details\nClick edit next to the About section. Provide a rich description of your company's mission and products using the integrated rich-text editor. Input your Headquarters location (City and Country Code), Founded Year (must be a 4-digit number between 1800 and the current year), website URL, and choose your Company Size (ranges from 1-10 to 1000+ employees).\n\n### 3. Match Signals\nGo to the Match Signals editor. These tags train Tierloom's automated pairing algorithm to recommend matches:\n* **Niche**: Select your brand's main product categories (e.g. Beauty, Tech, Food, Gaming).\n* **Working Style**: Set your operational style (e.g. 'Visual brief first', 'Creator-led concepts', 'Usage rights upfront', '7 day review cycle', 'Gifted collabs', 'Paid only').\n* **Creator Fit**: Select the categories of creators that best represent your ideal customer persona.\n\n### 4. Social Presence\nConnect your brand's official social media channels. The platform will automatically parse and classify the destination (Instagram, YouTube, X/Twitter) based on URL validation.\n\n### 5. Brand Gallery\nUse the gallery uploader to post photos or videos of your products. Enter titles, S3 uploader keys, and organize assets into categories (e.g., product line, lifestyle) to show creators what they will be working with.",
    readTime: "4 min read",
  },
  {
    id: "campaign-creation-launch",
    categoryId: "campaigns",
    title: "How to create, edit, and launch campaigns from your Workspace",
    content: "Workspace operators (Owners, Admins, and Managers) can draft and publish campaign briefs through a structured 5-step editor form:\n\n### 1. Setup\nSelect the managing Brand, input a Campaign Name, choose the Campaign Type (Paid or Barter), specify the Content Type (Creation + posting or UGC only), set the Campaign Budget, select a theme color, and upload a campaign cover image (AVIF, JPEG, PNG, WebP up to 10 MB).\n\n### 2. Creator Targeting\nSelect target influencer locations, required niche categories, eligibility tiers (Nano to Elite), audience demographics (gender, age limits 18-30), minimum follower size, and maximum applicant limits.\n\n### 3. Deliverables\nInput required counts for Instagram Reels, Stories, Posts, and YouTube Review Seconds. If **Free Product** is included, upload a product image (up to 10 MB), specify the product name, and write a product description. Set exclusivity terms and durations.\n\n### 4. Timeline & Visibility\nEnter the application closing date, content draft submission deadlines, and application window. Choose visibility: 'Open Call' for marketplace discovery or 'Private Invite' for direct outreach.\n\n### 5. Do's & Don'ts Rules\nEnter bulleted lists of Do's (e.g. 'Submit draft review first') and Don't's (e.g. 'Do not show competing logos') alongside custom rich-text brief notes.\n\n---\n\n### Draft and Live Modification Policies\n* **Auto-Save**: Tierloom automatically backs up your unsaved campaign forms to local storage every 30 seconds to prevent data loss.\n* **Locked-Live Rule**: For campaign security and to prevent manipulation or creator misdirection, **ONCE A CAMPAIGN IS PUBLISHED LIVE, IT CANNOT BE MODIFIED**. Ensure all rates, guidelines, deliverables, and deadlines are finalized before launching the open call.",
    readTime: "5 min read",
  },
  {
    id: "campaign-applications-management",
    categoryId: "campaigns",
    title: "How creators apply to briefs and how brands manage applications",
    content: "Once a campaign is live, the pitch and review process operates as follows:\n\n### 1. Creator Application\nCreators check requirements (tier, niche, location) and, if eligible, click 'Send Interest'. They can submit a pitch message explaining their content concept, draft plans, and expected rates.\n\n### 2. Brand Application Panel\nBrand operators review applications in their workspace. They can filter applicants by status (All, Pending, Accepted, Rejected) and sort by Recent submissions, Total reach, Avg engagement rate, or Creator rating.\n\n### 3. Metric Auditing\nClick any applicant card to inspect synced social statistics (reach estimate, followers count). Outliers with extremely high engagement rates (25% or more) are flagged as warnings, and accounts with broken connections show a 'Needs Reconnect' alert.\n\n### 4. Review Decisions\nOperators can click 'Approve' to transition creators to contract negotiations or 'Decline' to dismiss them. Both actions launch dialog confirmations to prevent accidental state changes.",
    readTime: "4 min read",
  },
  {
    id: "payments-escrow-withdrawal",
    categoryId: "payments",
    title: "Understanding the Campaign Escrow system, deal stages, and withdrawals",
    content: "Tierloom secures collaborations using an automated Escrow framework integrated with Razorpay:\n\n### 1. Deal and Payout Stages\n* **Scheduled (Pending Payment)**: The contract is initiated, and the brand is prompted to complete payment. The brand funds 100% of the deal value + service fees via Razorpay.\n* **Held in Escrow**: Funds are locked in Tierloom's secure escrow vault. These funds cannot be retrieved by the brand unless a dispute is resolved in their favor.\n* **Awaiting Review**: The creator has submitted deliverables. The brand has a set window to review draft files or links and accept or request revisions.\n* **Paid**: Acceptance of deliverables automatically triggers the release of funds from escrow directly into the creator's available wallet balance.\n\n### 2. Payout Withdrawals\n* Creators view available balances, pending holds, and transaction history in their Wallet dashboard.\n* To withdraw, creators click the **Withdraw** button to open the transfer form.\n* **Validations**: The minimum withdrawal is ₹100. Creators must input the Account Holder Name, Bank Account Number (must be 9 to 18 digits), and IFSC Code (must match the 11-digit regex format, e.g. SBIN0001234).\n* **Settlement**: Funds are transferred via Razorpay IMPS bank transfers. Transfers generally settle within a few hours.",
    readTime: "5 min read",
  },
];


export const FAQS = [
  {
    id: "faq-what-is-tierloom",
    question: "What is Tierloom?",
    answer: "Tierloom is a comprehensive collaboration network connecting brands, agencies, and creators. It streamlines the entire campaign lifecycle, from briefing and creator discovery to secure escrow payments and deliverable management.",
  },
  {
    id: "faq-pricing-cost",
    question: "How much does it cost to use Tierloom?",
    answer: "Creating a basic profile and browsing campaigns is free. Tierloom takes a standard service fee on completed campaign payouts to cover escrow and platform costs. Premium subscription tiers are available for advanced workspace and analytics features.",
  },
  {
    id: "faq-minimum-followers",
    question: "Do I need a minimum number of followers to join?",
    answer: "No, creators of all sizes can join Tierloom. We support everyone from nano-creators focusing on niche UGC to macro-influencers. Brands often search for specific engagement rates and niches rather than just follower counts.",
  },
  {
    id: "faq-verification-process",
    question: "How long does the verification process take?",
    answer: "Social account linking and baseline reach verification are automatic. If you apply for a premium Trust Badge, our team manually reviews your portfolio and past campaign history, which typically takes 2-3 business days.",
  },
  {
    id: "faq-agency-support",
    question: "Can I use Tierloom as an Agency representing multiple creators?",
    answer: "Yes, our Shared Workspace functionality allows agencies to manage multiple creator profiles, handle inbound briefs, and negotiate contracts on behalf of their talent under a unified dashboard.",
  },
  {
    id: "faq-escrow-safety",
    question: "How does the escrow system protect me?",
    answer: "The escrow system ensures the brand has the necessary funds before a creator starts working. Funds are locked securely and cannot be pulled back arbitrarily, guaranteeing that creators are paid upon delivering approved content.",
  },
  {
    id: "faq-payment-methods",
    question: "What payment methods are supported for withdrawing funds?",
    answer: "You can withdraw your wallet balance via direct bank transfer (ACH/SEPA), PayPal, or supported crypto wallets. Payout availability may vary slightly depending on your registered region.",
  },
  {
    id: "faq-payment-timeline",
    question: "How long does it take to receive payment after a campaign?",
    answer: "Once a brand approves your deliverables, funds are immediately released to your Tierloom Wallet. Bank withdrawals generally take 2-5 business days to process depending on your financial institution.",
  },
  {
    id: "faq-rate-negotiation",
    question: "Can I negotiate rates with a brand after applying to a brief?",
    answer: "Yes, the initial application is a pitch. During the Agreement phase (before escrow is funded), both the creator and the brand can message each other to adjust rates, deliverables, and timelines.",
  },
  {
    id: "faq-excessive-revisions",
    question: "What happens if a brand asks for more revisions than agreed?",
    answer: "Your contract specifies a set number of included revisions. If a brand requests edits beyond this scope, you can propose an addendum for extra compensation or raise a dispute to have our mediation team review the brief constraints.",
  },
  {
    id: "faq-media-kit-upload",
    question: "How do I upload my past work to my Media Kit?",
    answer: "Navigate to your Profile Editor and select the 'Media Kit' tab. Here you can upload video/image files directly or provide links to live posts on Instagram, TikTok, or YouTube to showcase your portfolio.",
  },
  {
    id: "faq-campaign-recommendations",
    question: "How does the automated campaign recommendation system work?",
    answer: "Tierloom matches creators with briefs based on content category tags, audience demographic data, and historical performance. Keeping your profile and media kit thoroughly updated ensures better quality matches.",
  },
  {
    id: "faq-multiple-socials",
    question: "Can I link multiple social media accounts?",
    answer: "Absolutely. You can link accounts from Instagram, TikTok, YouTube, and X (Twitter). Tierloom aggregates your reach across all platforms to present a unified audience metric to brands.",
  },
  {
    id: "faq-workspace-roles",
    question: "What are the different roles in a Shared Workspace?",
    answer: "Workspaces offer Administrator (full access/billing), Campaign Manager (can handle briefs and communication), and Auditor/Viewer (read-only analytics and reports) roles to securely collaborate with your team.",
  },
  {
    id: "faq-upgrade-premium",
    question: "How do I upgrade to Tierloom Premium?",
    answer: "Go to the Settings panel and select 'Subscription'. From there, you can view the Premium feature list and upgrade your plan using a credit card. Subscriptions can be billed monthly or annually.",
  },
  {
    id: "faq-campaign-analytics",
    question: "What analytics does Tierloom provide for my campaigns?",
    answer: "Tierloom tracks engagement metrics, click-through rates, and audience demographics for linked campaign posts. Premium users get access to cohort analysis and advanced ROI reporting.",
  },
  {
    id: "faq-cancel-contract",
    question: "Can I cancel a contract after it has been signed?",
    answer: "Canceling an active contract requires mutual consent from both parties. If the escrow is already funded, an unresolved cancellation may require intervention from our dispute mediation team to determine fund allocation.",
  },
  {
    id: "faq-delete-account",
    question: "How do I delete my Tierloom account?",
    answer: "You can request account deletion in the Settings > Privacy section. Please note that for compliance and tax purposes, financial transaction records and contracts cannot be entirely erased immediately.",
  },
  {
    id: "faq-deliverable-formats",
    question: "What formats are supported for deliverable uploads?",
    answer: "You can upload standard image formats (JPG, PNG) and high-res video formats (MP4, MOV). For files larger than our maximum upload size, you can submit unlisted cloud storage links (e.g., Google Drive, Frame.io).",
  },
  {
    id: "faq-content-rights",
    question: "Who owns the rights to the content I create?",
    answer: "Content rights are defined by the specific terms in each campaign brief. Brands may request temporary usage rights, full buyout, or whitelisting access. Always review the rights section in the contract before agreeing.",
  },
];


export const ICON_MAP: Record<string, LucideIcon> = {
  BookOpen,
  Compass,
  CreditCard,
  Users,
  MessageSquare,
};

export function getCategoryById(id: string): HelpCategory | undefined {
  return HELP_CATEGORIES.find((cat) => cat.id === id);
}

export function getArticleById(id: string): HelpArticle | undefined {
  return HELP_ARTICLES.find((art) => art.id === id);
}

export function getArticlesByCategory(categoryId: string): HelpArticle[] {
  return HELP_ARTICLES.filter((art) => art.categoryId === categoryId);
}
