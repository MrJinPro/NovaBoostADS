export type UserRole = 'advertiser' | 'streamer' | 'agency' | 'admin' | 'moderator';

export type AccountStatus = 'active' | 'suspended' | 'pending';

export type PlatformType = 'tiktok' | 'tiktok_live' | 'tiktok_shop' | 'tiktok_spark_ads' | 'tiktok_video';

export type CampaignStatus = 'draft' | 'under_review' | 'invoice_pending' | 'active' | 'completed' | 'paused' | 'rejected';

export type ApplicationStatus = 'pending' | 'accepted' | 'contract_pending' | 'in_progress' | 'proof_submitted' | 'approved' | 'paid' | 'rejected';

export type LanguageCode = 'en' | 'ru' | 'es' | 'pt' | 'de' | 'fr' | 'it' | 'tr' | 'ar' | 'hi' | 'ja' | 'ko' | 'zh';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'USDT' | 'KZT' | 'UAH' | 'RUB';

export interface MapCoordinates {
  topPercent: string;
  leftPercent: string;
  lat?: number;
  lng?: number;
}

export interface CampaignStreamerRequirements {
  maxCCV?: number;
  minStreams?: number;
  minRating?: number;
  minContractCompletionRate?: number;
  verifiedOnly?: boolean;
  agencyOnly?: boolean;
  kycOnly?: boolean;
}

export interface CampaignIntegrationFormat {
  format: string;
  requirements?: string;
}

export interface CampaignBrandMaterial {
  name: string;
  type: string;
  url: string;
}

export interface CampaignProductDetails {
  isProvided: boolean;
  unitsCount?: number;
  unitCost?: number;
  requiresReturn?: boolean;
  shippingMethod?: string;
  shippingPayer?: string;
  dispatchDays?: number;
  deliveryDays?: number;
}

export type CampaignScenarioType =
  | 'live_integration'
  | 'video_integration'
  | 'content_creator'
  | 'game_integration'
  | 'tiktok_shop'
  | 'app_promotion'
  | 'website_promotion'
  | 'offline_business';

export type ExtendedPaymentModelType =
  | 'fixed_task'
  | 'per_live'
  | 'live_series'
  | 'per_video'
  | 'per_post'
  | 'cpa_install'
  | 'cpl_reg'
  | 'cps_sale'
  | 'promocode_revshare'
  | 'cpm_views'
  | 'cpc_clicks'
  | 'combined';

export interface CampaignScenarioDetails {
  scenarioType: CampaignScenarioType;
  // 1. LIVE Integration
  liveElements?: string[]; // 'verbal_mention', 'banner_overlay', 'pinned_comment', 'product_demo', 'product_use', 'branded_clothing', 'logo_placement', 'branded_background', 'giveaway', 'promo_code', 'qr_code', 'link_in_bio'
  minLiveDurationMinutes?: number;
  mandatoryMentionsCount?: number;
  startTiming?: 'immediate' | 'after_15m' | 'after_30m' | 'flexible';
  repeatMentionsAllowed?: boolean;

  // 2. Video Integration
  minVideoDurationSec?: number;
  videoAspect?: 'vertical_9_16' | 'horizontal_16_9' | 'any';
  mandatoryShots?: string[];
  mandatoryPhrases?: string[];
  subtitlesRequired?: boolean;
  publicationDeadlineDays?: number;
  keepPublicDays?: number;

  // 3. Content Creator
  contentType?: 'review' | 'unboxing' | 'comparison' | 'tutorial' | 'reaction' | 'compilation' | 'educational';
  desiredOutcome?: string;

  // 4. Game Integration
  gameName?: string;
  gameLink?: string;
  requiredGameplayMinutes?: number;
  demonstrateMechanics?: string[];
  specificModeToPlay?: string;
  gamePromoCode?: string;
  installDuringLive?: boolean;
  registerNewAccount?: boolean;

  // 5. TikTok Shop
  shopProductName?: string;
  shopProductUrl?: string;
  shopProductCardShow?: boolean;
  mandatoryProductShowCount?: number;
  mandatoryClicksGoal?: number;
  useShopCoupon?: boolean;

  // 6. App Promotion
  appStoreUrl?: string;
  playStoreUrl?: string;
  showInstallation?: boolean;
  showRegistration?: boolean;
  appUseScenario?: string;

  // 7. Website Promotion
  websiteUrl?: string;
  showWebsiteDemo?: boolean;
  clickThroughRequired?: boolean;
  requireWebRegistration?: boolean;
  requireWebLeadForm?: boolean;
  webPromoCode?: string;

  // 8. Offline Business
  venueAddress?: string;
  promoPeriodStart?: string;
  promoPeriodEnd?: string;
  geoRadiusKm?: number;
  geoRestrictions?: string[];
}

export interface CampaignSelectionCriteria {
  avgCcvMin?: number;
  avgVideoViewsMin?: number;
  avgLikesMin?: number;
  avgCommentsMin?: number;
  avgSharesMin?: number;
  engagementRateMin?: number;
  targetCountries?: string[];
  targetLanguages?: LanguageCode[];
  nicheCategories?: string[];
  integrationExperienceRequired?: boolean;
  minContractCompletionRate?: number;
  minRating?: number;
  novaBoostAgencyOnly?: boolean;
  kycVerifiedOnly?: boolean;
  tiktokShopActiveRequired?: boolean;
  liveCapabilityRequired?: boolean;
  videoCapabilityRequired?: boolean;
  readyToReceivePhysicalGoods?: boolean;
  readyForOfflineEvents?: boolean;
}

export interface CampaignCooperationConditions {
  ndaRequired?: boolean;
  allowBrandAssetsUsage?: boolean;
  preApproveScriptRequired?: boolean;
  preApproveVideoRequired?: boolean;
  deleteContentAfterCampaign?: boolean;
  itemKeptByStreamer?: boolean;
  itemReturnRequired?: boolean;
  minAgeLimit?: number;
  mandatoryBrandbook?: boolean;
  nonCompeteDays?: number;
}

export interface CampaignCCVTier {
  rangeLabel: string;
  minCCV: number;
  maxCCV: number;
  payout: number;
}

export interface CampaignFollowerTier {
  label: string;
  payout: number;
}

export interface CampaignPaymentModel {
  type: 'fixed' | 'ccv_tiered' | 'follower_tiered' | 'performance' | 'hybrid' | ExtendedPaymentModelType;
  fixedAmount?: number;
  ccvTiers?: CampaignCCVTier[];
  followerTiers?: CampaignFollowerTier[];
  performanceMetric?: string;
  performanceRate?: number;
  hybridBase?: number;
  hybridBonusPerCCV?: number;
  // Extended fields for TZ 4.2
  unitRate?: number; // e.g. rate per live, rate per video, rate per install, rate per 1000 views
  seriesCount?: number; // e.g. 5, 10, 30 lives
  revsharePercent?: number; // % from sales via promocode
  hybridKpiBonus?: number;
}

export interface CampaignExecutionRequirements {
  minDurationMinutes?: number;
  minMentionsCount?: number;
  mandatoryElements?: string[];
}

export interface CampaignPreCalculation {
  projectedStreamersCount: number;
  projectedTotalReach: number;
  projectedViews: number;
  projectedCPM: number;
  escrowAmount: number;
}

export interface Campaign {
  id: string;
  title: string;
  brandName: string;
  brandLogo: string;
  businessType: string; // e.g. Cafe/Restaurant, Car Sales/Export, E-commerce, Mobile App, Local Service
  productCategory?: string;
  campaignObjective?: string;
  country: string;
  city: string;
  address?: string;
  mapCoordinates?: MapCoordinates;
  verifiedBrand: boolean;
  category: string;
  description: string;
  detailedSpecs?: string;
  budgetTotal: number;
  payoutPerStreamer: number; // 60% of total split
  platformCommission: number; // 40% platform fee
  currency: CurrencyCode;
  platforms: PlatformType[];
  targetCountries: string[];
  targetLanguages: LanguageCode[];
  targetTimezone?: string;
  minAudienceAvg: number;
  minFollowers: number;
  streamerRequirements?: CampaignStreamerRequirements;
  integrationFormats?: CampaignIntegrationFormat[];
  brandMaterials?: CampaignBrandMaterial[];
  productDetails?: CampaignProductDetails;
  scenarioDetails?: CampaignScenarioDetails;
  selectionCriteria?: CampaignSelectionCriteria;
  cooperationConditions?: CampaignCooperationConditions;
  paymentModel?: CampaignPaymentModel;
  executionRequirements?: CampaignExecutionRequirements;
  verificationMethods?: ('euler_stream' | 'ai_vod' | 'manual_moderator' | 'manual_advertiser')[];
  preCalculatedMetrics?: CampaignPreCalculation;
  deliverables: string[];
  status: CampaignStatus;
  prohibitedCheckPassed: boolean;
  prohibitedAcknowledged: boolean;
  moderationType: 'advertiser' | 'platform'; // Who moderates streamers: Advertiser or Platform Team
  bannerUrl?: string;
  promotionalText?: string;
  chatbotScript?: string;
  promoCode?: string;
  invoiceNumber?: string;
  invoiceStatus?: 'unpaid' | 'paid' | 'escrow_locked';
  createdAt: string;
  deadline: string;
  spotsTotal: number;
  spotsTaken: number;
  tags: string[];
}

export interface StreamerProfile {
  id: string;
  name: string;
  handle: string; // TikTok handle @username
  avatar: string;
  verified: boolean;
  primaryPlatform: PlatformType;
  primaryCategory: string;
  country: string;
  city?: string;
  languages: LanguageCode[];
  avgViewers: number;
  followers: number;
  engagementRate: number;
  rating: number;
  reviewsCount: number;
  completedDeals: number;
  totalEarned: number;
  bio: string;
  sampleVideoUrl?: string;
  isLive?: boolean;
  liveTitle?: string;
  liveCcv?: number;
  channels: {
    platform: PlatformType;
    url: string;
    followers: number;
    avgCCV: number;
  }[];
}

export interface StreamerSocialLinks {
  tiktok?: string;
  telegram?: string;
  instagram?: string;
  youtube?: string;
  discord?: string;
}

export interface AdvertiserCompanyInfo {
  logoUrl: string;
  name: string;
  website: string;
  country: string;
  city: string;
  address: string;
  email: string;
  phone: string;
}

export interface AdvertiserContactPerson {
  firstName: string;
  lastName: string;
  position: string;
}

export interface AdvertiserSocialLinks {
  website?: string;
  linkedin?: string;
  instagram?: string;
  telegram?: string;
  twitter?: string;
}

export interface AdvertiserAboutInfo {
  description: string;
  businessCategory: string;
  companySize: string;
  socials: AdvertiserSocialLinks;
}

export interface AdvertiserPaymentMethod {
  id: string;
  type: 'card' | 'usdt_trc20' | 'wire_transfer';
  label: string;
  details: string;
  isDefault?: boolean;
}

export interface AdvertiserPaymentRecord {
  id: string;
  date: string;
  amount: number;
  currency: CurrencyCode;
  type: 'deposit' | 'escrow_lock' | 'payout_release' | 'refund';
  description: string;
  method: string;
  status: 'completed' | 'pending' | 'failed';
  invoiceNumber?: string;
}

export interface AdvertiserFinance {
  balance: number;
  currency: CurrencyCode;
  paymentMethods: AdvertiserPaymentMethod[];
  paymentHistory: AdvertiserPaymentRecord[];
}

export interface AdvertiserSettings {
  notificationsEmail: boolean;
  notificationsInApp: boolean;
  autoRenewCampaigns: boolean;
  timezone: string;
}

export interface AdvertiserFullProfile {
  company: AdvertiserCompanyInfo;
  contactPerson: AdvertiserContactPerson;
  about: AdvertiserAboutInfo;
  finance: AdvertiserFinance;
  settings: AdvertiserSettings;
}

export interface StreamerPayoutDetails {
  usdtTrc20?: string;
  usdtErc20?: string;
  bankTransfer?: string;
}

export interface StreamerSettings {
  receiveNotifications: boolean;
  showProfilePublicly: boolean;
  allowBrandOffers: boolean;
  autoAcceptInvites: boolean;
}

export interface StreamerFullProfile {
  firstName: string;
  lastName: string;
  middleName?: string;
  tikTokHandle: string;
  tikTokUrl: string;
  liveUrl: string;
  avatarUrl: string;
  description: string;

  followers: number;
  avgCcv: number;
  peakCcv: number;
  avgStreamDuration: string;
  country: string;
  language: string;
  contentCategory: string;

  socials: StreamerSocialLinks;
  payouts: StreamerPayoutDetails;
  settings: StreamerSettings;
}

export interface UserProfile {
  uid: string;
  role: UserRole;
  email: string;
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt: string;
  language: LanguageCode;
  currency: CurrencyCode;
  country: string;
  timezone: string;
  avatarUrl: string;
  status: AccountStatus;
  fullName: string;
  firstName?: string;
  lastName?: string;
  middleName?: string;
  tikTokHandle?: string;
  tikTokHandleLower?: string;
  tikTokUrl?: string;
  liveUrl?: string;
  companyName?: string;
  businessType?: string;
  bio?: string;
  followers?: number;
  following?: number;
  likes?: number;
  avgCcv?: number;
  peakCcv?: number;
  avgStreamDuration?: string;
  contentCategory?: string;
  socials?: StreamerSocialLinks;
  payouts?: StreamerPayoutDetails;
  streamerSettings?: StreamerSettings;
}

export interface AuthUser {
  id: string;
  role: UserRole;
  fullName: string;
  email: string;
  emailVerified?: boolean;
  createdAt?: string;
  lastLoginAt?: string;
  language?: LanguageCode;
  currency?: CurrencyCode;
  country?: string;
  timezone?: string;
  avatar?: string;
  avatarUrl?: string;
  status?: AccountStatus;
  tikTokHandle?: string;
  companyName?: string;
  businessType?: string;
  bio?: string;
}

export interface UserRegistrationData {
  role: UserRole;
  fullName: string;
  email: string;
  // Streamer specific
  tikTokHandle?: string;
  tikTokFollowers?: number;
  tikTokAvgCcv?: number;
  nicheCategory?: string;
  sampleLink?: string;
  // Advertiser specific
  companyName?: string;
  businessType?: string;
  country?: string;
  city?: string;
  businessAddress?: string;
  websiteUrl?: string;
  // Admin specific
  adminDepartment?: string;
  accessKey?: string;
}

export interface Invoice {
  invoiceNumber: string;
  campaignId: string;
  campaignTitle: string;
  brandName: string;
  businessType: string;
  country: string;
  city: string;
  totalAmount: number;
  streamerPayout60: number; // 60%
  platformCommission40: number; // 40%
  currency: CurrencyCode;
  issuedAt: string;
  status: 'unpaid' | 'paid' | 'refunded';
  paymentMethod?: string;
}

export interface CampaignApplication {
  id: string;
  campaignId: string;
  campaignTitle?: string;
  streamerId: string;
  streamerName: string;
  streamerAvatar: string;
  streamerRating: number;
  proposedPrice: number;
  message: string;
  status: ApplicationStatus;
  appliedAt: string;
  proofUrl?: string;
  proofNotes?: string;
  proofSubmittedAt?: string;
  escrowStatus: 'none' | 'locked' | 'released' | 'refunded';
}

export interface Contract {
  id: string;
  campaignId: string;
  campaignTitle: string;
  brandName: string;
  streamerName: string;
  amount: number;
  platformFee: number; // 40%
  streamerShare: number; // 60%
  currency: CurrencyCode;
  signedByBrandAt?: string;
  signedByStreamerAt?: string;
  status: 'draft' | 'active' | 'fulfilled' | 'disputed' | 'cancelled';
  terms: string[];
}

export interface ModerationRule {
  id: string;
  categoryName: string;
  isProhibited: boolean;
  description: string;
  keywords: string[];
  severity: 'high' | 'medium' | 'low';
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  actor: string;
  actorRole: UserRole;
  details: string;
  timestamp: string;
  ipAddress: string;
}

export interface AiMatchResult {
  score: number; // 0 to 100
  matchLevel: 'Elite Match' | 'Strong Fit' | 'Moderate' | 'Low Affinity';
  summary: string;
  keyStrengths: string[];
  potentialRisks: string[];
  recommendedDeliverableTip: string;
  targetAudienceOverlap: number; // %
}

