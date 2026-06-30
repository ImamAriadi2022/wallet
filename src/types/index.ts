export type SyncStatus = "SYNCED" | "PENDING" | "CONFLICT"

export interface BaseEntity {
  version?: number
  syncStatus?: SyncStatus
}

export interface SocialEvent {
  id: number;
  date: string;
  category: string;
  person: string;
  location: string;
  amount: number;
  note: string;
}

export type TransactionType = "INCOME" | "EXPENSE" | "TRANSFER";
export type AccountType = "CASH" | "BANK" | "EWALLET" | "INVESTMENT" | "CRYPTO" | "OTHER" | "PHYSICAL_CASH" | "DIGITAL_BALANCE" | "DIGITAL_SAVINGS" | "US_STOCK";

export interface Account {
  id: string;
  userId: string;
  name: string;
  type: string;
  balance: number;
  currency: string;
  color: string;
  icon: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  accountId: string;
  type: TransactionType;
  amount: number;
  description: string | null;
  category: string;
  transactionDate: string;
  notes: string | null;
  toAccountId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IncomeCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface ExpenseCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export type GoalCategory = "FINANCE" | "CAREER" | "EDUCATION" | "TRAVEL" | "HEALTH" | "PROJECT" | "PERSONAL" | "OTHER";

export interface GoalMilestone {
  id: string;
  title: string;
  description?: string;
  isCompleted: boolean;
  completedAt?: string;
  order: number;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  targetValue: number;
  currentValue: number;
  targetDate?: string;
  icon?: string;
  color?: string;
  category?: GoalCategory;
  status?: string;
  notes?: string;
  linkedAccountId?: string;
  savingsType?: "FISIK" | "SALDO" | "REKSA_DANA" | "SAHAM" | "CRYPTO";
  milestones?: GoalMilestone[];
  relatedTasks?: string[];
  relatedProjects?: string[];
  syncType?: "ACCOUNT" | "TRIP" | "WISHLIST";
  syncId?: string;
  imageUrl?: string;
  quote?: string;
  createdAt?: string;
  startDate?: string;
}

export interface Holding {
  id: string;
  userId: string;
  name: string;
  type: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export type TravelChecklistCategory = "Pakaian" | "Dokumen" | "Elektronik" | "Mandi & Kosmetik" | "Obat-obatan" | "Perlengkapan" | "Lain-lain";

export interface TravelChecklistItem {
  id: string;
  title: string;
  category: TravelChecklistCategory;
  isCompleted: boolean;
  notes?: string;
  referenceLinks?: string;
}

export type TravelResearchCategory = "Transport" | "Hotel" | "Food" | "Tourism" | "Rental Vehicle" | "Emergency";

export interface TravelResearchItem {
  id: string;
  category: TravelResearchCategory;
  vendor: string;
  price: number;
  researchDate: string;
  referenceUrl?: string;
  notes?: string;
  departurePoint?: string;
  arrivalPoint?: string;
}

export interface TravelAgendaItem {
  id: string;
  day: number;
  startTime: string;
  endTime: string;
  activity: string;
  location?: string;
  notes?: string;
}

export interface BudgetSubItem {
  label: string;
  amount: number;
  departure?: string;
  arrival?: string;
}

export interface BudgetBreakdown {
  transport: number;
  accommodation: number;
  food: number;
  tourism: number;
  shopping: number;
  emergencyFund: number;
  other: number;
  transportDetails: BudgetSubItem[];
  accommodationDetails: BudgetSubItem[];
  foodDetails: BudgetSubItem[];
  tourismDetails: BudgetSubItem[];
  shoppingDetails: BudgetSubItem[];
  otherDetails: BudgetSubItem[];
}

export interface TravelReview {
  summary: string;
  costEfficiency: number;
  biggestCategory: string;
  notes: string;
  lessonsLearned: string;
}

export interface TravelKnowledgeItem {
  id: string;
  category: "Hotel" | "Transport" | "Food" | "Tourism" | "Experience";
  title: string;
  rating: number; // 1-5
  notes: string;
}

export interface Trip {
  id: string;
  title: string;
  budget: number;
  actualExpense: number;
  savedAmount: number;
  status: "PLANNING" | "SAVING" | "READY" | "ACTIVE" | "COMPLETED" | "CANCELLED";
  startDate: string;
  endDate: string;
  destination: string;
  goalId?: string;
  savingAccountId?: string;
  notes?: string;
  checklist?: TravelChecklistItem[];
  research?: TravelResearchItem[];
  budgetBreakdown?: BudgetBreakdown;
  review?: TravelReview;
  knowledgeBase?: TravelKnowledgeItem[];
  agenda?: TravelAgendaItem[];
}


export interface WeddingEvent {
  id: string;
  personName: string;
  eventType: string;
  eventDate: string;
  location: string;
  amount: number;
  accountId: string;
  notes?: string;
}

export interface Task {
  id: string;
  userId?: string;
  title: string;
  description: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  status: "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE" | "CANCELLED";
  dueDate: string;
  labels: { id: string; name: string; color: string }[];
  projectId?: string;
  teamId?: string;
  assigneeId?: string;
  assignee?: { id: string; name: string; username: string; avatar: string };
  checklist?: { id: string; title: string; isDone: boolean }[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  progress: number;
  status: "PLANNING" | "ACTIVE" | "COMPLETED" | "ON_HOLD" | "CANCELLED";
  color: string;
  teamId?: string;
  userId?: string;
  taskCount?: number;
  startDate?: string;
  endDate?: string;
  createdAt?: string;
}

export interface OfflineStoreDetails {
  name: string;
  location: string;
  contact?: string;
  notes?: string;
}

export interface WishlistItem {
  id: string;
  title: string;
  storeType: string;
  targetPrice: number;
  currentPrice: number;
  marketplaceLinks: { name: string; url: string }[];
  offlineStore?: OfflineStoreDetails;
  notes?: string;
  status: string;
}

export interface ActivityLog {
  id: string;
  type: "FINANCE" | "TASK" | "PROJECT" | "SOCIAL" | "TRAVEL";
  title: string;
  description: string;
  timestamp: string;
}

export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  username: string;
  bio: string;
  avatar: string;
  plan: "Free" | "Pro" | "Team" | "AI Premium";
  joinedAt?: string;
}

export interface TeamMember {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  role: "Owner" | "Admin" | "Member" | "Viewer";
}

export interface TeamFile {
  id: string;
  name: string;
  size: string;
  uploader: string;
  uploaderId?: string;
  date: string;
}

export interface Team {
  id: string;
  name: string;
  description: string;
  inviteCode: string;
  ownerId: string;
  members: TeamMember[];
  projects: string[]; // project ids
  tasks: string[]; // task ids
  files: TeamFile[];
}

export interface TrustedDevice {
  id: string;
  deviceName: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
}

export interface LoginHistoryEntry {
  id: string;
  timestamp: string;
  ipAddress: string;
  location: string;
  device: string;
  status: "Success" | "Failed";
}

export interface ActiveSession {
  id: string;
  device: string;
  location: string;
  ipAddress: string;
  startedAt: string;
}

export interface AIAccessHistoryEntry {
  id: string;
  timestamp: string;
  action: string;
  accessedData: string[];
}

export interface FeatureFlags {
  ENABLE_BILLING: boolean;
  ENABLE_PAYMENT_GATEWAY: boolean;
  ENABLE_PREMIUM_FEATURES: boolean;
  ENABLE_TEAMS: boolean;
  ENABLE_AI_PREMIUM: boolean;
}

export interface AIConsents {
  analyzeData: boolean;
  analyzeFinance: boolean;
  analyzeGoals: boolean;
  analyzeTasks: boolean;
  analyzeWishlist: boolean;
}

export interface NotificationItem {
  id: string;
  category: "TASK" | "GOAL" | "TEAM" | "FINANCE" | "AI" | "TRAVEL";
  title: string;
  description: string;
  time: string;
  unread: boolean;
  metadata?: string;
}

export type FeatureStatus = "ENABLED" | "DISABLED" | "BETA" | "DEPRECATED";

export interface ModuleFlags {
  goals: FeatureStatus;
  travel: FeatureStatus;
  wishlist: FeatureStatus;
  teams: FeatureStatus;
  aiFeatures: FeatureStatus;
  billing: FeatureStatus;
  notifications: FeatureStatus;
  publicSharing: FeatureStatus;
  activityFeed: FeatureStatus;
  socialModule: FeatureStatus;
  feedback: FeatureStatus;
  testimonials: FeatureStatus;
}

export type FeedbackQuestionType = "rating" | "single_choice" | "multiple_choice" | "text" | "textarea" | "yes_no";

export interface SurveyQuestion {
  id: string;
  question: string;
  type: FeedbackQuestionType;
  options?: string[];
  order: number;
}

export interface SurveyCampaign {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  status: "DRAFT" | "ACTIVE" | "CLOSED" | "ARCHIVED";
  questions: SurveyQuestion[];
  createdAt: string;
}

export interface SurveyAnswer {
  questionId: string;
  question: string;
  type: FeedbackQuestionType;
  answer: string | string[];
}

export interface SurveySubmission {
  id: string;
  campaignId: string;
  userId: string;
  userName: string;
  answers: SurveyAnswer[];
  submittedAt: string;
  appVersion: string;
}

export interface RoadmapFeature {
  id: string;
  title: string;
  description: string;
  status: "PROPOSED" | "IN_DEVELOPMENT" | "COMPLETED";
  votes: { userId: string; interest: "INTERESTED" | "NOT_INTERESTED" }[];
  createdAt: string;
}

export interface SubscriptionPlan {
  id: "FREE" | "PRO" | "LIFETIME" | "ENTERPRISE";
  name: string;
  description: string;
  dailyAiQuota: number;
  storageLimit: string;
  teamLimit: number;
  shareLimit: number;
  enabledFeatures: string[];
  priceMonthly: number;
  priceYearly: number;
  badgeColor: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  username: string;
  joined: string;
  plan: "FREE" | "PRO" | "LIFETIME" | "ENTERPRISE";
  status: "ACTIVE" | "EXPIRED" | "TRIAL" | "LIFETIME" | "SUSPENDED";
  startedAt: string;
  expiredAt: string;
  dailyAiQuota: number;
  storageLimit: string;
}

export interface PromptRegistry {
  goalRoadmap: string;
  taskBreakdown: string;
  travelPlanner: string;
  wishlistPlanner: string;
  projectMilestone: string;
}

export interface PaymentGatewayConfig {
  stripe: "OFF" | "COMING_SOON" | "PLANNED" | "ACTIVE";
  midtrans: "OFF" | "COMING_SOON" | "PLANNED" | "ACTIVE";
  xendit: "OFF" | "COMING_SOON" | "PLANNED" | "ACTIVE";
}

export interface SharedContent {
  id: string;
  resourceId?: string;
  type: "GOAL" | "TRIP";
  title: string;
  owner: string;
  shareUrl?: string;
  moderationNote?: string;
  payload?: Record<string, unknown>;
  sharedAt: string;
  views: number;
  status: "VISIBLE" | "HIDDEN" | "ARCHIVED";
  createdById?: string;
  updatedAt?: string;
}

export interface ProductConfig {
  maintenanceMode: boolean;
  registrationEnabled: boolean;
  billingEnabled: boolean;
  aiEnabled: boolean;
  publicSharingEnabled: boolean;
  teamsEnabled: boolean;
  travelEnabled: boolean;
  goalsEnabled: boolean;
  aiGeminiEndpoint: string;
  aiGeminiKey: string;
  aiDeepseekEndpoint: string;
  aiDeepseekKey: string;
  aiGrokEndpoint: string;
  aiGrokKey: string;
  apiCoinGeckoKey: string;
  apiCoinGeckoEndpoint: string;
  apiExchangeRateKey: string;
  apiExchangeRateEndpoint: string;
  apiFinnhubKey: string;
  apiFinnhubEndpoint: string;
  apiMetalsKey: string;
  apiMetalsEndpoint: string;
}

export interface ApiIntegrationConfig {
  apiCoinGeckoKey: string;
  apiCoinGeckoEndpoint: string;
  apiExchangeRateKey: string;
  apiExchangeRateEndpoint: string;
  apiFinnhubKey: string;
  apiFinnhubEndpoint: string;
  apiMetalsKey: string;
  apiMetalsEndpoint: string;
}

export interface ApiIntegrationItem {
  id: string;
  slot: string;
  provider: string;
  name: string;
  apiKey: string;
  endpoint: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminActivityLog {
  id: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  expiryDate: string;
  usageCount: number;
  status: "ACTIVE" | "EXPIRED";
}

export type TestimonialStatus = "DRAFT" | "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "PUBLISHED" | "ARCHIVED";
export type TestimonialCategory = "Finance" | "Goals" | "Travel" | "Tasks" | "Projects" | "Wishlist" | "Teams" | "General Experience";

export interface SocialMediaProfile {
  platform: "Instagram" | "LinkedIn" | "GitHub" | "X" | "TikTok" | "Website" | "Portfolio";
  username: string;
  url: string;
}

export interface IdentityPreferences {
  showFullName: boolean;
  showUsernameOnly: boolean;
  hideSocialMedia: boolean;
  showProfilePhoto: boolean;
  allowPublicDisplay: boolean;
}

export interface Testimonial {
  id: string;
  userId: string;
  displayName: string;
  username: string;
  avatar: string;
  title: string;
  content: string;
  rating: number;
  category: TestimonialCategory;
  socialMedia?: SocialMediaProfile[];
  identityPreferences: IdentityPreferences;
  status: TestimonialStatus;
  isFeatured: boolean;
  isSuccessStory: boolean;
  moderationNote?: string;
  submittedAt: string;
  updatedAt: string;
  publishedAt?: string;
}

// NEXAI v3.4 Campaign Engagement System Types
export type CampaignType = "FEEDBACK" | "TESTIMONIAL" | "ROADMAP_VOTING" | "FUTURE"
export type CampaignStatus = "DRAFT" | "ACTIVE" | "SCHEDULED" | "COMPLETED" | "ARCHIVED"
export type CampaignPriority = 1 | 2 | 3 | 4
export type CampaignAudience = "ALL_USERS" | "NEW_USERS" | "ACTIVE_USERS" | "FREE_USERS" | "PRO_USERS" | "USERS_WITH_GOALS" | "USERS_WITH_TRAVEL" | "USERS_WITH_AI_USAGE" | "USERS_WITHOUT_TESTIMONIAL"
export type ResubmissionPolicy = "DISABLED" | "ALLOWED" | "FORCED"
export type TestimonialParticipationStatus = "NEVER_SUBMITTED" | "SUBMITTED" | "PUBLISHED" | "ARCHIVED" | "REJECTED"
export type CampaignFrequency = "IMMEDIATELY" | "AFTER_3_DAYS" | "AFTER_7_DAYS" | "AFTER_14_DAYS" | "CUSTOM"
export type PopupDismissStatus = "PENDING" | "REMIND_LATER" | "COMPLETED" | "DISMISSED"

export interface Campaign {
  id: string
  type: CampaignType
  title: string
  description: string
  status: CampaignStatus
  priority: CampaignPriority
  audience: CampaignAudience
  frequency: CampaignFrequency
  customDays?: number
  startsAt: string
  endsAt: string
  link: string
  resubmissionPolicy?: ResubmissionPolicy
  reminderEnabled?: boolean
  reminderTime1?: string
  reminderTime2?: string
  createdAt: string
  updatedAt: string
}

export interface UserTestimonialStatus {
  userId: string
  testimonialId: string
  status: TestimonialParticipationStatus
  updatedAt: string
}

export interface CampaignAnalytics {
  campaignId: string
  views: number
  started: number
  completed: number
  remindLater: number
  dismissed: number
  reminderSent: number
  reminderViewed: number
  reminderClicked: number
}

export interface ReminderLog {
  id: string
  campaignId: string
  userId: string
  action: "SENT" | "VIEWED" | "CLICKED" | "DISMISSED"
  timestamp: string
}

export interface UserCampaignInteraction {
  campaignId: string
  userId: string
  status: PopupDismissStatus
  remindedAt?: string
  completedAt?: string
  dismissedAt?: string
}

// NEXAI v4.1 Marketing Landing Types
export interface LandingHero {
  headline: string
  subheadline: string
  ctaPrimary: string
  ctaSecondary: string
}

export interface LandingFeature {
  id: string
  category: "Productivity" | "Finance" | "Collaboration" | "Privacy" | "AI Assistance"
  title: string
  description: string
  imageUrl: string
  benefits: string[]
}

export interface LandingPhilosophy {
  id: string
  title: string
  description: string
  icon: string
  order: number
}

export interface DeveloperSocialLinks {
  github: string
  linkedin: string
  instagram: string
  twitter: string
  website: string
  youtube: string
}

export interface LandingDeveloper {
  name: string
  photo: string
  bio: string
  vision: string
  story: string
  roadmap: string
  socialLinks: DeveloperSocialLinks
}

export type InstallEventType =
  | "INSTALL_PAGE_VISITED"
  | "INSTALL_SUPPORTED"
  | "INSTALL_UNSUPPORTED"
  | "INSTALL_STARTED"
  | "INSTALL_COMPLETED"
  | "INSTALL_CANCELLED"
  | "GUIDE_OPENED"
  | "GUIDE_COMPLETED"

export interface InstallEvent {
  id: string
  type: InstallEventType
  platform: string
  browser: string
  timestamp: string
}

export interface DeviceInfo {
  platform: "Android" | "iOS" | "iPadOS" | "Windows" | "macOS" | "Linux"
  browser: string
  browserVersion: string
  isPwaSupported: boolean
  isStandalone: boolean
  deviceType: "mobile" | "tablet" | "desktop"
  osVersion: string
  isInstallSupported: boolean
}

export interface DownloadFAQ {
  id: string
  question: string
  answer: string
  order: number
}

export interface DownloadWizardStep {
  id: string
  platform: "Android" | "iOS" | "Windows"
  stepNumber: number
  title: string
  description: string
  imageUrl?: string
}

export interface LandingDownload {
  androidGuide: string
  iosGuide: string
  windowsGuide: string
  macGuide: string
  linuxGuide: string
  headline?: string
  subheadline?: string
  ctaText?: string
  trustMessage?: string
  faqs?: DownloadFAQ[]
  wizardSteps?: DownloadWizardStep[]
}

export interface LandingContact {
  email: string
  github: string
  linkedin: string
  instagram: string
  whatsapp: string
  businessEmail: string
}

export interface LandingFAQ {
  id: string
  question: string
  answer: string
  order: number
}

export interface LandingSEO {
  title: string
  description: string
  keywords: string[]
}

export type LandingTestimonialHighlight = {
  id: string
  quote: string
  name: string
  role: string
  avatar: string
  rating: number
}

export interface AIFeedbackLog {
  id: string;
  timestamp: string;
  promptType: string;
  originalOutput: unknown;
  revisedOutput: unknown;
  rating?: number;
  feedback?: string;
  feature?: string;
}

export interface AIAnalyticsSummary {
  totalRequests: number;
  todayRequests: number;
  quotaConsumption: number;
  quotaConsumptionRate?: number;
  mostUsedFeature: string | null;
  topUsers: { user: { id: string; username?: string; name?: string; avatar?: string }; requests: number; totalTokens: number }[];
  planDistribution: Record<string, number>;
  totalTokens?: number;
  estimatedCost?: number;
  mostUsedFeatures?: { feature: string; count: number }[];
  avgRating?: number;
  satisfactionScore?: number;
  totalFeedback?: number;
  quotaTrend?: { date: string; requests: number }[];
}

export interface LandingContent {
  hero: LandingHero
  features: LandingFeature[]
  philosophies: LandingPhilosophy[]
  developer: LandingDeveloper
  download: LandingDownload
  contact: LandingContact
  faqs: LandingFAQ[]
  seo: LandingSEO
  testimonialHighlights: LandingTestimonialHighlight[]
}

export type DebtType = "DEBT" | "RECEIVABLE"
export type DebtStatus = "ACTIVE" | "PAID" | "OVERDUE"

export interface Debt {
  id: string
  userId: string
  type: string
  name: string
  amount: number
  remainingAmount: number
  dueDate: string | null
  status: string
  notes: string | null
  createdAt: string
  updatedAt: string
}
