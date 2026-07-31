import React, { useState } from 'react';
import { 
  X, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  Target, 
  Users, 
  Globe, 
  Layers, 
  FileText, 
  Package, 
  DollarSign, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Cpu, 
  BarChart3, 
  Upload, 
  Plus, 
  Trash2, 
  Building2, 
  HelpCircle,
  Eye,
  Radio,
  Share2,
  Video,
  Gamepad2,
  ShoppingBag,
  Smartphone,
  Globe2,
  MapPin,
  Lock,
  FileCheck2,
  Award,
  Sliders,
  Tag,
  Tv,
  Flame,
  ShieldAlert,
  Percent,
  TrendingUp,
  FileCode,
  UserCheck
} from 'lucide-react';
import { 
  Campaign, 
  CurrencyCode, 
  LanguageCode, 
  CampaignIntegrationFormat,
  CampaignBrandMaterial,
  CampaignCCVTier,
  CampaignFollowerTier,
  CampaignScenarioType,
  CampaignScenarioDetails,
  CampaignSelectionCriteria,
  CampaignCooperationConditions,
  ExtendedPaymentModelType
} from '../types';

interface CampaignBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitCampaign: (campaign: Campaign) => void;
  brandName?: string;
  brandLogo?: string;
  currentCurrency?: CurrencyCode;
  currentLang?: LanguageCode;
}

const OBJECTIVES = [
  { id: 'brand_awareness', title: 'Узнаваемость бренда', desc: 'Максимальный охват аудитории и узнаваемость бренда в TikTok LIVE' },
  { id: 'sales', title: 'Продажа товара', desc: 'Прямые продажи товара через кликабельные ссылки и интеграции' },
  { id: 'app_install', title: 'Установка приложения', desc: 'Генерация установок мобильного приложения с отслеживанием' },
  { id: 'tiktok_shop', title: 'TikTok Shop', desc: 'Интеграция с официальной корзиной TikTok Shop во время эфира' },
  { id: 'event_promo', title: 'Продвижение мероприятия', desc: 'Привлечение участников на онлайн или оффлайн ивенты' },
  { id: 'lead_gen', title: 'Генерация лидов', desc: 'Сбор контактов, заявок и предзаказов через чат-бота' },
  { id: 'subscriptions', title: 'Подписки', desc: 'Рост подписчиков в соцсетях и Telegram-канале бренда' },
  { id: 'registrations', title: 'Регистрация пользователей', desc: 'Привлечение новых пользователей на веб-сайт или сервис' },
];

const INTEGRATION_FORMATS = [
  'Упоминание бренда',
  'Баннер на экране',
  'Закреплённый комментарий',
  'Демонстрация товара',
  'Распаковка',
  'Обзор продукта',
  'Использование товара во время эфира',
  'TikTok Shop',
  'Промокод',
  'QR-код',
  'Переход по ссылке',
  'Видео до эфира',
  'Видео после эфира',
  'Серия эфиров',
  'Интеграция в баттлах',
  'Конкурс',
  'Giveaway',
  'Ответы на вопросы о продукте'
];

export const SCENARIO_TYPES_CONFIG: {
  id: CampaignScenarioType;
  title: string;
  icon: any;
  desc: string;
  badge: string;
}[] = [
  { id: 'live_integration', title: '1. LIVE-интеграция', icon: Radio, desc: 'Реклама во время прямого эфира в TikTok LIVE (устное упоминание, баннер, демо, одежда, QR)', badge: 'Прямой эфир' },
  { id: 'video_integration', title: '2. Видео-интеграция', icon: Video, desc: 'Заранее записанный видеоролик с жесткими требованиями по хронометражу и обязательным фразам', badge: 'Видео ролик' },
  { id: 'content_creator', title: '3. Контент-креатор', icon: Sparkles, desc: 'Авторский контент (обзор, распаковка, сравнение, реакция) с творческой свободой', badge: 'Авторский контент' },
  { id: 'game_integration', title: '4. Игровая интеграция', icon: Gamepad2, desc: 'Для разработчиков игр (геймплей, механики, установка, промокоды и онлайн-баттлы)', badge: 'Game Dev' },
  { id: 'tiktok_shop', title: '5. TikTok Shop', icon: ShoppingBag, desc: 'Прямая интеграция карточки товара, показы в корзине, клики и рекламные купоны', badge: 'TikTok Shop' },
  { id: 'app_promotion', title: '6. Продвижение приложения', icon: Smartphone, desc: 'Генерация установок (App Store / Play Market), регистраций и использования приложения', badge: 'App Install' },
  { id: 'website_promotion', title: '7. Продвижение сайта', icon: Globe2, desc: 'Переходы на сайт, демонстрация сервиса, регистрация, заявки и веб-промокоды', badge: 'Web Traffic' },
  { id: 'offline_business', title: '8. Продвижение офлайн-бизнеса', icon: MapPin, desc: 'Привлечение гостей в ресторан, салон, фитнес или ивент по локации и промокодам', badge: 'Local Biz' },
];

export const EXTENDED_PAYMENT_MODELS_CONFIG: {
  id: ExtendedPaymentModelType | 'fixed' | 'ccv_tiered' | 'follower_tiered' | 'performance' | 'hybrid';
  label: string;
  desc: string;
  icon: any;
}[] = [
  { id: 'fixed', label: 'Фиксированная за задание', desc: 'Единоразовая выплата за выполнение ТЗ', icon: DollarSign },
  { id: 'per_live', label: 'Оплата за один эфир', desc: 'Фиксированная ставка (например $100 за эфир)', icon: Radio },
  { id: 'live_series', label: 'Оплата за серию эфиров', desc: 'Пакет из 5, 10 или 30 прямых эфиров', icon: Layers },
  { id: 'per_video', label: 'Оплата за видеоролик', desc: 'Ставка за каждый опубликованный видеоролик', icon: Video },
  { id: 'per_post', label: 'Оплата за каждый пост', desc: 'Фиксированное вознаграждение за публикацию', icon: FileText },
  { id: 'cpa_install', label: 'CPA (За установку)', desc: 'Оплата за каждое скачивание и установку', icon: Smartphone },
  { id: 'cpl_reg', label: 'CPL (За регистрацию)', desc: 'Оплата за создание профиля / лид', icon: UserCheck },
  { id: 'cps_sale', label: 'CPS (За продажу)', desc: 'Оплата за каждую успешную оплату заказа', icon: ShoppingBag },
  { id: 'promocode_revshare', label: '% по промокоду', desc: 'Стример получает роялти с каждой продажи', icon: Percent },
  { id: 'cpm_views', label: 'CPM (За 1000 просмотров)', desc: 'Оплата за количество просмотров / охват', icon: Eye },
  { id: 'cpc_clicks', label: 'CPC (За клики)', desc: 'Оплата за переход по уникальной ссылке', icon: TrendingUp },
  { id: 'hybrid', label: 'Комбинированная модель', desc: 'Фикс + % с продаж + KPI бонус за онлайн', icon: Sparkles },
];

export const CampaignBuilderModal: React.FC<CampaignBuilderModalProps> = ({
  isOpen,
  onClose,
  onSubmitCampaign,
  brandName = 'BrandCorp',
  brandLogo = 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=150&auto=format&fit=crop&q=80',
  currentCurrency = 'USD',
  currentLang = 'ru'
}) => {
  const [currentStep, setCurrentStep] = useState(1);

  // DYNAMIC SCENARIO STATE (TZ 4.2)
  const [scenarioType, setScenarioType] = useState<CampaignScenarioType>('live_integration');

  // Scenario 1: LIVE
  const [liveElements, setLiveElements] = useState<string[]>([
    'verbal_mention', 'pinned_comment', 'product_demo', 'promo_code'
  ]);
  const [minLiveDurationMinutes, setMinLiveDurationMinutes] = useState(15);
  const [mandatoryMentionsCount, setMandatoryMentionsCount] = useState(5);
  const [startTiming, setStartTiming] = useState<'immediate' | 'after_15m' | 'after_30m' | 'flexible'>('after_15m');
  const [repeatMentionsAllowed, setRepeatMentionsAllowed] = useState(true);

  // Scenario 2: Video
  const [minVideoDurationSec, setMinVideoDurationSec] = useState(60);
  const [videoAspect, setVideoAspect] = useState<'vertical_9_16' | 'horizontal_16_9' | 'any'>('vertical_9_16');
  const [mandatoryShotsText, setMandatoryShotsText] = useState('Крупный план логотипа, Использование продукта в кадре, Финальный призыв с промокодом');
  const [mandatoryPhrasesText, setMandatoryPhrasesText] = useState('Переходите по ссылке в описании профиля, Используйте промокод NOVA2026');
  const [subtitlesRequired, setSubtitlesRequired] = useState(true);
  const [publicationDeadlineDays, setPublicationDeadlineDays] = useState(5);
  const [keepPublicDays, setKeepPublicDays] = useState(30);

  // Scenario 3: Content Creator
  const [contentType, setContentType] = useState<'review' | 'unboxing' | 'comparison' | 'tutorial' | 'reaction' | 'compilation' | 'educational'>('review');
  const [desiredOutcome, setDesiredOutcome] = useState('Показать реальные эмоции и преимущество продукта перед аналогами с авторской подачей.');

  // Scenario 4: Game Integration
  const [gameName, setGameName] = useState('CyberStrike Mobile');
  const [gameLink, setGameLink] = useState('https://cyberstrike.game/download');
  const [requiredGameplayMinutes, setRequiredGameplayMinutes] = useState(20);
  const [demonstrateMechanicsText, setDemonstrateMechanicsText] = useState('Прохождение туториала, Мультиплеер баттл, Открытие кейса');
  const [specificModeToPlay, setSpecificModeToPlay] = useState('PvP Режим 5v5');
  const [gamePromoCode, setGamePromoCode] = useState('GAMER2026');
  const [installDuringLive, setInstallDuringLive] = useState(true);
  const [registerNewAccount, setRegisterNewAccount] = useState(true);

  // Scenario 5: TikTok Shop
  const [shopProductName, setShopProductName] = useState('Беспроводные Наушники ProSound');
  const [shopProductUrl, setShopProductUrl] = useState('https://tiktok.com/shop/item/99201');
  const [shopProductCardShow, setShopProductCardShow] = useState(true);
  const [mandatoryProductShowCount, setMandatoryProductShowCount] = useState(10);
  const [mandatoryClicksGoal, setMandatoryClicksGoal] = useState(500);
  const [useShopCoupon, setUseShopCoupon] = useState(true);

  // Scenario 6: App Promotion
  const [appStoreUrl, setAppStoreUrl] = useState('https://apps.apple.com/app/id123456');
  const [playStoreUrl, setPlayStoreUrl] = useState('https://play.google.com/store/apps/details?id=com.app');
  const [showInstallation, setShowInstallation] = useState(true);
  const [showRegistration, setShowRegistration] = useState(true);
  const [appUseScenario, setAppUseScenario] = useState('Зарегистрироваться, сделать первый виртуальный перевод или тест сервиса');

  // Scenario 7: Website Promotion
  const [websiteUrl, setWebsiteUrl] = useState('https://novaboost.example.com');
  const [showWebsiteDemo, setShowWebsiteDemo] = useState(true);
  const [clickThroughRequired, setClickThroughRequired] = useState(true);
  const [requireWebRegistration, setRequireWebRegistration] = useState(true);
  const [requireWebLeadForm, setRequireWebLeadForm] = useState(false);
  const [webPromoCode, setWebPromoCode] = useState('WEBBOOST20');

  // Scenario 8: Offline Business
  const [venueAddress, setVenueAddress] = useState('г. Алматы, пр. Достык 105, ТРЦ Dostyk Plaza');
  const [promoPeriodStart, setPromoPeriodStart] = useState('2026-08-01');
  const [promoPeriodEnd, setPromoPeriodEnd] = useState('2026-08-31');
  const [geoRadiusKm, setGeoRadiusKm] = useState(15);

  // SELECTION CRITERIA STATE (TZ 4.2)
  const [avgVideoViewsMin, setAvgVideoViewsMin] = useState(5000);
  const [avgLikesMin, setAvgLikesMin] = useState(500);
  const [avgCommentsMin, setAvgCommentsMin] = useState(50);
  const [avgSharesMin, setAvgSharesMin] = useState(20);
  const [engagementRateMin, setEngagementRateMin] = useState(3.5);
  const [integrationExperienceRequired, setIntegrationExperienceRequired] = useState(false);
  const [tiktokShopActiveRequired, setTiktokShopActiveRequired] = useState(false);
  const [liveCapabilityRequired, setLiveCapabilityRequired] = useState(true);
  const [videoCapabilityRequired, setVideoCapabilityRequired] = useState(false);
  const [readyToReceivePhysicalGoods, setReadyToReceivePhysicalGoods] = useState(false);
  const [readyForOfflineEvents, setReadyForOfflineEvents] = useState(false);

  // COOPERATION CONDITIONS STATE (TZ 4.2)
  const [ndaRequired, setNdaRequired] = useState(false);
  const [allowBrandAssetsUsage, setAllowBrandAssetsUsage] = useState(true);
  const [preApproveScriptRequired, setPreApproveScriptRequired] = useState(true);
  const [preApproveVideoRequired, setPreApproveVideoRequired] = useState(false);
  const [deleteContentAfterCampaign, setDeleteContentAfterCampaign] = useState(false);
  const [itemKeptByStreamer, setItemKeptByStreamer] = useState(true);
  const [itemReturnRequired, setItemReturnRequired] = useState(false);
  const [minAgeLimit, setMinAgeLimit] = useState(18);
  const [mandatoryBrandbook, setMandatoryBrandbook] = useState(true);
  const [nonCompeteDays, setNonCompeteDays] = useState(14);

  // EXTENDED PAYMENT MODEL RATES (TZ 4.2)
  const [unitRate, setUnitRate] = useState(100);
  const [seriesCount, setSeriesCount] = useState(5);
  const [revsharePercent, setRevsharePercent] = useState(15);
  const [hybridKpiBonus, setHybridKpiBonus] = useState(200);

  // STEP 1: Basic Info
  const [title, setTitle] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [detailedSpecs, setDetailedSpecs] = useState('');
  const [businessCategory, setBusinessCategory] = useState('E-Commerce & Ритейл');
  const [productCategory, setProductCategory] = useState('Электроника & Гаджеты');
  const [objective, setObjective] = useState('sales');

  // STEP 2: Selection Logic
  const [moderationType, setModerationType] = useState<'platform' | 'advertiser'>('platform');

  // STEP 3: Streamer Requirements
  const [minFollowers, setMinFollowers] = useState(1000);
  const [minCCV, setMinCCV] = useState(20);
  const [maxCCV, setMaxCCV] = useState<number | ''>('');
  const [minStreams, setMinStreams] = useState(30);
  const [minRating, setMinRating] = useState(4.7);
  const [minCompletionRate, setMinCompletionRate] = useState(90);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [agencyOnly, setAgencyOnly] = useState(false);
  const [kycOnly, setKycOnly] = useState(true);

  // STEP 4: Geography & Timezone
  const [targetCountries, setTargetCountries] = useState<string[]>(['Казахстан', 'Узбекистан', 'ОАЭ']);
  const [targetLanguages, setTargetLanguages] = useState<LanguageCode[]>(['ru', 'en']);
  const [timezone, setTimezone] = useState('UTC+5 (Алматы / Ташкент)');

  // STEP 5: Integration Formats
  const [selectedFormats, setSelectedFormats] = useState<{ format: string; requirements: string }[]>([
    { format: 'Упоминание бренда', requirements: 'Озвучить название 5 раз за эфир' },
    { format: 'Закреплённый комментарий', requirements: 'Закрепить ссылку на промо в чате' },
    { format: 'Промокод', requirements: 'Назвать промокод NOVA2026' }
  ]);

  // STEP 6: Brand Materials
  const [materials, setMaterials] = useState<CampaignBrandMaterial[]>([
    { name: 'Логотип Бренда (PNG прозрачный)', type: 'Баннер / Логотип', url: 'https://brand.com/logo.png' },
    { name: 'Брендбук и гайдлайн интеграции', type: 'PDF / Руководство', url: 'https://brand.com/guidelines.pdf' }
  ]);
  const [newMatName, setNewMatName] = useState('');
  const [newMatType, setNewMatType] = useState('Изображение / Видео');
  const [newMatUrl, setNewMatUrl] = useState('');

  // STEP 7: Physical Product Logistics
  const [productProvided, setProductProvided] = useState(true);
  const [productUnitsCount, setProductUnitsCount] = useState(5);
  const [productUnitCost, setProductUnitCost] = useState(150);
  const [productRequiresReturn, setProductRequiresReturn] = useState(false);
  const [productShippingMethod, setProductShippingMethod] = useState('CDEK / Экспресс-Курьер');
  const [productShippingPayer, setProductShippingPayer] = useState('Рекламодатель');
  const [productDispatchDays, setProductDispatchDays] = useState(2);
  const [productDeliveryDays, setProductDeliveryDays] = useState(5);

  // STEP 8: Payment Model
  const [paymentModelType, setPaymentModelType] = useState<'fixed' | 'ccv_tiered' | 'follower_tiered' | 'performance' | 'hybrid'>('fixed');
  const [fixedAmount, setFixedAmount] = useState(100);
  const [ccvTiers, setCcvTiers] = useState<CampaignCCVTier[]>([
    { rangeLabel: '20–49 CCV', minCCV: 20, maxCCV: 49, payout: 15 },
    { rangeLabel: '50–99 CCV', minCCV: 50, maxCCV: 99, payout: 30 },
    { rangeLabel: '100–199 CCV', minCCV: 100, maxCCV: 199, payout: 60 },
    { rangeLabel: '200–499 CCV', minCCV: 200, maxCCV: 499, payout: 120 },
    { rangeLabel: '500–999 CCV', minCCV: 500, maxCCV: 999, payout: 250 },
    { rangeLabel: '1000+ CCV', minCCV: 1000, maxCCV: 9999, payout: 500 }
  ]);
  const [followerTiers, setFollowerTiers] = useState<CampaignFollowerTier[]>([
    { label: 'до 5 000', payout: 30 },
    { label: '5 000 – 20 000', payout: 75 },
    { label: '20 000 – 50 000', payout: 150 },
    { label: '50 000+', payout: 300 }
  ]);
  const [performanceMetric, setPerformanceMetric] = useState('За 100 уникальных переходов');
  const [performanceRate, setPerformanceRate] = useState(25);
  const [hybridBase, setHybridBase] = useState(50);
  const [hybridBonusPerCCV, setHybridBonusPerCCV] = useState(2);

  // STEP 9: Budget Limits
  const [totalBudget, setTotalBudget] = useState(5000);
  const [autoStopBudget, setAutoStopBudget] = useState(true);

  // STEP 10: Execution Requirements
  const [minDurationMinutes, setMinDurationMinutes] = useState(10);
  const [minMentionsCount, setMinMentionsCount] = useState(5);
  const [mandatoryElements, setMandatoryElements] = useState<string[]>([
    'Показать товар в кадре',
    'Произнести промокод голосом',
    'Закрепить комментарий в чате'
  ]);

  // STEP 11: Verification Methods
  const [verificationMethods, setVerificationMethods] = useState<('euler_stream' | 'ai_vod' | 'manual_moderator' | 'manual_advertiser')[]>([
    'euler_stream',
    'ai_vod',
    'manual_moderator'
  ]);

  // STEP 12: Pre-calculation & Prohibited check
  const [prohibitedAcknowledged, setProhibitedAcknowledged] = useState(false);

  if (!isOpen) return null;

  // Toggle helpers
  const handleToggleFormat = (fmt: string) => {
    const exists = selectedFormats.find(f => f.format === fmt);
    if (exists) {
      setSelectedFormats(selectedFormats.filter(f => f.format !== fmt));
    } else {
      setSelectedFormats([...selectedFormats, { format: fmt, requirements: '' }]);
    }
  };

  const handleUpdateFormatReq = (fmt: string, req: string) => {
    setSelectedFormats(selectedFormats.map(f => f.format === fmt ? { ...f, requirements: req } : f));
  };

  const handleAddMaterial = () => {
    if (!newMatName || !newMatUrl) return;
    setMaterials([...materials, { name: newMatName, type: newMatType, url: newMatUrl }]);
    setNewMatName('');
    setNewMatUrl('');
  };

  const handleRemoveMaterial = (index: number) => {
    setMaterials(materials.filter((_, i) => i !== index));
  };

  const handleToggleMandatory = (elem: string) => {
    if (mandatoryElements.includes(elem)) {
      setMandatoryElements(mandatoryElements.filter(e => e !== elem));
    } else {
      setMandatoryElements([...mandatoryElements, elem]);
    }
  };

  const handleToggleVerification = (method: 'euler_stream' | 'ai_vod' | 'manual_moderator' | 'manual_advertiser') => {
    if (verificationMethods.includes(method)) {
      if (verificationMethods.length > 1) {
        setVerificationMethods(verificationMethods.filter(m => m !== method));
      }
    } else {
      setVerificationMethods([...verificationMethods, method]);
    }
  };

  // Calculations for Step 12
  const platformCommission = Math.round(totalBudget * 0.40);
  const streamerPayoutsTotal = Math.round(totalBudget * 0.60);
  const estimatedStreamersCount = Math.max(3, Math.round(streamerPayoutsTotal / (fixedAmount || 100)));
  const estimatedReach = estimatedStreamersCount * minCCV * 15;
  const estimatedViews = estimatedReach * 2.5;
  const estimatedCPM = Number(((totalBudget / estimatedViews) * 1000).toFixed(2)) || 12.5;

  const handlePublishCampaign = () => {
    const newCmp: Campaign = {
      id: `cmp-${Date.now()}`,
      title: title || 'Новая Рекламная Кампания',
      brandName: brandName,
      brandLogo: brandLogo,
      businessType: businessCategory,
      productCategory,
      campaignObjective: objective,
      country: targetCountries[0] || 'Казахстан',
      city: 'Алматы',
      verifiedBrand: true,
      category: businessCategory,
      description: shortDesc || 'Рекламная интеграция в TikTok LIVE',
      detailedSpecs,
      budgetTotal: totalBudget,
      payoutPerStreamer: Math.round(streamerPayoutsTotal / estimatedStreamersCount),
      platformCommission: platformCommission,
      currency: (currentCurrency || 'USD') as CurrencyCode,
      platforms: ['tiktok_live'],
      targetCountries,
      targetLanguages,
      targetTimezone: timezone,
      minAudienceAvg: minCCV,
      minFollowers: minFollowers,
      streamerRequirements: {
        maxCCV: maxCCV ? Number(maxCCV) : undefined,
        minStreams,
        minRating,
        minContractCompletionRate: minCompletionRate,
        verifiedOnly,
        agencyOnly,
        kycOnly
      },
      integrationFormats: selectedFormats,
      brandMaterials: materials,
      productDetails: {
        isProvided: productProvided,
        unitsCount: productProvided ? productUnitsCount : undefined,
        unitCost: productProvided ? productUnitCost : undefined,
        requiresReturn: productProvided ? productRequiresReturn : undefined,
        shippingMethod: productProvided ? productShippingMethod : undefined,
        shippingPayer: productProvided ? productShippingPayer : undefined,
        dispatchDays: productProvided ? productDispatchDays : undefined,
        deliveryDays: productProvided ? productDeliveryDays : undefined
      },
      scenarioDetails: {
        scenarioType,
        liveElements,
        minLiveDurationMinutes,
        mandatoryMentionsCount,
        startTiming,
        repeatMentionsAllowed,
        minVideoDurationSec,
        videoAspect,
        mandatoryShots: mandatoryShotsText.split(',').map(s => s.trim()).filter(Boolean),
        mandatoryPhrases: mandatoryPhrasesText.split(',').map(s => s.trim()).filter(Boolean),
        subtitlesRequired,
        publicationDeadlineDays,
        keepPublicDays,
        contentType,
        desiredOutcome,
        gameName,
        gameLink,
        requiredGameplayMinutes,
        demonstrateMechanics: demonstrateMechanicsText.split(',').map(s => s.trim()).filter(Boolean),
        specificModeToPlay,
        gamePromoCode,
        installDuringLive,
        registerNewAccount,
        shopProductName,
        shopProductUrl,
        shopProductCardShow,
        mandatoryProductShowCount,
        mandatoryClicksGoal,
        useShopCoupon,
        appStoreUrl,
        playStoreUrl,
        showInstallation,
        showRegistration,
        appUseScenario,
        websiteUrl,
        showWebsiteDemo,
        clickThroughRequired,
        requireWebRegistration,
        requireWebLeadForm,
        webPromoCode,
        venueAddress,
        promoPeriodStart,
        promoPeriodEnd,
        geoRadiusKm
      },
      selectionCriteria: {
        avgCcvMin: minCCV,
        avgVideoViewsMin,
        avgLikesMin,
        avgCommentsMin,
        avgSharesMin,
        engagementRateMin,
        targetCountries,
        targetLanguages,
        integrationExperienceRequired,
        minContractCompletionRate: minCompletionRate,
        minRating,
        novaBoostAgencyOnly: agencyOnly,
        kycVerifiedOnly: kycOnly,
        tiktokShopActiveRequired,
        liveCapabilityRequired,
        videoCapabilityRequired,
        readyToReceivePhysicalGoods,
        readyForOfflineEvents
      },
      cooperationConditions: {
        ndaRequired,
        allowBrandAssetsUsage,
        preApproveScriptRequired,
        preApproveVideoRequired,
        deleteContentAfterCampaign,
        itemKeptByStreamer,
        itemReturnRequired,
        minAgeLimit,
        mandatoryBrandbook,
        nonCompeteDays
      },
      paymentModel: {
        type: paymentModelType,
        fixedAmount,
        ccvTiers,
        followerTiers,
        performanceMetric,
        performanceRate,
        hybridBase,
        hybridBonusPerCCV,
        unitRate,
        seriesCount,
        revsharePercent,
        hybridKpiBonus
      },
      executionRequirements: {
        minDurationMinutes,
        minMentionsCount,
        mandatoryElements
      },
      verificationMethods,
      preCalculatedMetrics: {
        projectedStreamersCount: estimatedStreamersCount,
        projectedTotalReach: estimatedReach,
        projectedViews: estimatedViews,
        projectedCPM: estimatedCPM,
        escrowAmount: totalBudget
      },
      deliverables: selectedFormats.map(f => `${f.format}: ${f.requirements || 'Выполнение согласно ТЗ'}`),
      status: 'invoice_pending',
      prohibitedCheckPassed: true,
      prohibitedAcknowledged,
      moderationType,
      invoiceNumber: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      invoiceStatus: 'unpaid',
      createdAt: new Date().toISOString(),
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      spotsTotal: estimatedStreamersCount,
      spotsTaken: 0,
      tags: [businessCategory, productCategory, 'TikTok LIVE']
    };

    onSubmitCampaign(newCmp);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-5xl w-full my-auto shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* WIZARD HEADER */}
        <div className="p-6 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 text-slate-950 shadow-lg shadow-cyan-500/20 font-black">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                Конструктор Кампании (Campaign Builder)
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold">
                  ТЗ №4
                </span>
              </h2>
              <p className="text-xs text-slate-400">Многоэтапный мастер создания интеграции с автоматическим поиском и эскроу-гарантией.</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP PROGRESS BAR */}
        <div className="bg-slate-950 px-6 py-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center justify-between text-xs font-mono mb-2">
            <span className="text-cyan-400 font-bold">Шаг {currentStep} из 12:</span>
            <span className="text-slate-300 font-bold">
              {currentStep === 1 && '1. Основная информация'}
              {currentStep === 2 && '2. Способ подбора стримеров'}
              {currentStep === 3 && '3. Требования к стримеру'}
              {currentStep === 4 && '4. География'}
              {currentStep === 5 && '5. Формат интеграции'}
              {currentStep === 6 && '6. Материалы рекламодателя'}
              {currentStep === 7 && '7. Работа с товаром'}
              {currentStep === 8 && '8. Модель оплаты'}
              {currentStep === 9 && '9. Ограничение бюджета'}
              {currentStep === 10 && '10. Требования к выполнению'}
              {currentStep === 11 && '11. Проверка выполнения'}
              {currentStep === 12 && '12. Предварительный расчёт'}
            </span>
          </div>

          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden flex gap-0.5">
            {Array.from({ length: 12 }).map((_, i) => (
              <div 
                key={i}
                onClick={() => setCurrentStep(i + 1)}
                className={`h-full flex-1 transition-all cursor-pointer ${
                  i + 1 <= currentStep ? 'bg-gradient-to-r from-cyan-400 to-indigo-500' : 'bg-slate-800 hover:bg-slate-700'
                }`}
              />
            ))}
          </div>
        </div>

        {/* STEP CONTENT BODY */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* STEP 1: Основная информация */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-cyan-400" />
                  <span>Шаг 1. Основная информация о компании & продукте</span>
                </h3>
              </div>

              {/* Dynamic Scenario Selection Grid (TZ 4.2) */}
              <div className="space-y-3 p-5 rounded-3xl bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span>Сценарий Рекламной Кампании (ТЗ №4.2) *</span>
                  </label>
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px] font-mono font-bold">
                    Интерфейс подстроится под формат
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {SCENARIO_TYPES_CONFIG.map((sc) => {
                    const IconComp = sc.icon;
                    const isSel = scenarioType === sc.id;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => setScenarioType(sc.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                          isSel
                            ? 'bg-gradient-to-br from-cyan-950/90 to-slate-900 border-cyan-500 text-white shadow-xl shadow-cyan-500/10'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <div className={`p-2 rounded-xl ${isSel ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400'}`}>
                              <IconComp className="w-4 h-4" />
                            </div>
                            <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full ${isSel ? 'bg-cyan-500/30 text-cyan-300 font-bold' : 'bg-slate-800 text-slate-400'}`}>
                              {sc.badge}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-white">{sc.title}</h4>
                          <p className="text-[10px] text-slate-400 mt-1 leading-relaxed line-clamp-2">{sc.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Название Кампании *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Пример: Летняя распродажа смартфонов & гаджетов"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Категория Бизнеса</label>
                  <select
                    value={businessCategory}
                    onChange={(e) => setBusinessCategory(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
                  >
                    <option value="E-Commerce & Ритейл">E-Commerce & Ритейл</option>
                    <option value="Сеть Кафе & Ресторанов">Сеть Кафе & Ресторанов</option>
                    <option value="Автосалон & Экспорт авто">Автосалон & Экспорт авто</option>
                    <option value="Мобильное Приложение & IT">Мобильное Приложение & IT</option>
                    <option value="Одежда & Мода / Красота">Одежда & Мода / Красота</option>
                    <option value="Финансы & Банкинг">Финансы & Банкинг</option>
                    <option value="Образование & Курсы">Образование & Курсы</option>
                    <option value="Игры & Киберспорт">Игры & Киберспорт</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Категория Рекламируемого Товара / Услуги</label>
                  <input
                    type="text"
                    value={productCategory}
                    onChange={(e) => setProductCategory(e.target.value)}
                    placeholder="Электроника, Наушники, Курсы английского, Онлайн-сервис..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Краткое Описание</label>
                  <input
                    type="text"
                    value={shortDesc}
                    onChange={(e) => setShortDesc(e.target.value)}
                    placeholder="Кратко о ключевом предложении для стримеров"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
                  />
                </div>

                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-bold text-slate-300">Подробное Техническое Задание (ТЗ для стримера)</label>
                  <textarea
                    rows={4}
                    value={detailedSpecs}
                    onChange={(e) => setDetailedSpecs(e.target.value)}
                    placeholder="Укажите подробные инструкции: как представить продукт, ключевые фразы, интонации, ограничения и обязательные правила..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
                  />
                </div>
              </div>

              {/* Objectives Grid */}
              <div className="space-y-3 pt-2">
                <label className="text-xs font-bold text-slate-300">Цель Рекламной Кампании *</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {OBJECTIVES.map((obj) => (
                    <button
                      key={obj.id}
                      type="button"
                      onClick={() => setObjective(obj.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all ${
                        objective === obj.id
                          ? 'bg-cyan-500/20 border-cyan-500 text-white shadow-lg'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className="font-bold text-xs text-cyan-300 flex items-center justify-between">
                        <span>{obj.title}</span>
                        {objective === obj.id && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">{obj.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Способ подбора стримеров */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-cyan-400" />
                  <span>Шаг 2. Способ подбора стримеров</span>
                </h3>
                <p className="text-xs text-slate-400">Выберите логику распределения заявок исполнителей.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button
                  type="button"
                  onClick={() => setModerationType('platform')}
                  className={`p-6 rounded-3xl border text-left transition-all relative overflow-hidden ${
                    moderationType === 'platform'
                      ? 'bg-gradient-to-br from-indigo-950/80 to-slate-900 border-cyan-500 text-white shadow-2xl'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="p-3 rounded-2xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                      <Cpu className="w-6 h-6" />
                    </span>
                    {moderationType === 'platform' && (
                      <span className="px-3 py-1 rounded-full bg-cyan-500 text-slate-950 font-black text-xs">Выбрано</span>
                    )}
                  </div>
                  <h4 className="text-base font-black text-white">Вариант 1: Автоматическое распределение платформой</h4>
                  <ul className="text-xs text-slate-300 mt-3 space-y-2 list-disc list-inside">
                    <li>Стримеры подают заявки на участие</li>
                    <li>Алгоритм проверяет соответствие критериям и средний CCV</li>
                    <li>Модераторы NovaBoost утверждают финальный список</li>
                    <li>Максимальная скорость запуска без лишних ручных действий</li>
                  </ul>
                </button>

                <button
                  type="button"
                  onClick={() => setModerationType('advertiser')}
                  className={`p-6 rounded-3xl border text-left transition-all relative overflow-hidden ${
                    moderationType === 'advertiser'
                      ? 'bg-gradient-to-br from-violet-950/80 to-slate-900 border-violet-500 text-white shadow-2xl'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="p-3 rounded-2xl bg-violet-500/20 text-violet-300 border border-violet-500/30">
                      <Users className="w-6 h-6" />
                    </span>
                    {moderationType === 'advertiser' && (
                      <span className="px-3 py-1 rounded-full bg-violet-500 text-slate-950 font-black text-xs">Выбрано</span>
                    )}
                  </div>
                  <h4 className="text-base font-black text-white">Вариант 2: Ручной выбор рекламодателем</h4>
                  <ul className="text-xs text-slate-300 mt-3 space-y-2 list-disc list-inside">
                    <li>Стримеры отправляют отклики с портфолио</li>
                    <li>Вы лично просматриваете профиль и статистику каждого автора</li>
                    <li>Самостоятельно принимаете или отклоняете каждую заявку</li>
                    <li>Полный контроль над стилем и подачей блогера</li>
                  </ul>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Требования к стримеру */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-cyan-400" />
                  <span>Шаг 3. Фильтрация и требования к стримеру</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Мин. Подписчиков в TikTok</label>
                  <select
                    value={minFollowers}
                    onChange={(e) => setMinFollowers(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-mono focus:border-cyan-500 outline-none"
                  >
                    <option value={1000}>от 1 000 подписчиков</option>
                    <option value={5000}>от 5 000 подписчиков</option>
                    <option value={10000}>от 10 000 подписчиков</option>
                    <option value={50000}>от 50 000 подписчиков</option>
                    <option value={100000}>от 100 000+ подписчиков</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Средний Онлайн (Average CCV)</label>
                  <select
                    value={minCCV}
                    onChange={(e) => setMinCCV(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-mono focus:border-cyan-500 outline-none"
                  >
                    <option value={20}>не менее 20 CCV</option>
                    <option value={50}>не менее 50 CCV</option>
                    <option value={100}>не менее 100 CCV</option>
                    <option value={300}>не менее 300 CCV</option>
                    <option value={500}>не менее 500 CCV</option>
                    <option value={1000}>не менее 1 000 CCV</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Максимальный Онлайн (Опционально)</label>
                  <input
                    type="number"
                    value={maxCCV}
                    onChange={(e) => setMaxCCV(e.target.value ? Number(e.target.value) : '')}
                    placeholder="Не ограничено"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-mono focus:border-cyan-500 outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Мин. Проведённых Эфиров</label>
                  <input
                    type="number"
                    value={minStreams}
                    onChange={(e) => setMinStreams(Number(e.target.value))}
                    placeholder="30"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-mono focus:border-cyan-500 outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Минимальный Рейтинг Автор (★)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={minRating}
                    onChange={(e) => setMinRating(Number(e.target.value))}
                    placeholder="4.7"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-mono focus:border-cyan-500 outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Мин. Просмотров Роликов (Avg Views)</label>
                  <input
                    type="number"
                    value={avgVideoViewsMin}
                    onChange={(e) => setAvgVideoViewsMin(Number(e.target.value))}
                    placeholder="5000"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-mono focus:border-cyan-500 outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Минимальный ER (Engagement Rate %)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={engagementRateMin}
                    onChange={(e) => setEngagementRateMin(Number(e.target.value))}
                    placeholder="3.5"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-mono focus:border-cyan-500 outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Мин. % Завершённых Контрактов</label>
                  <input
                    type="number"
                    value={minCompletionRate}
                    onChange={(e) => setMinCompletionRate(Number(e.target.value))}
                    placeholder="90%"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-mono focus:border-cyan-500 outline-none"
                  />
                </div>
              </div>

              {/* Status & Capabilities checkboxes */}
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <span className="text-xs font-bold text-slate-300">Критерии Способностей и Статуса Исполнителя (ТЗ №4.2):</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={verifiedOnly}
                      onChange={(e) => setVerifiedOnly(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-xs font-bold text-slate-200">Только проверенные авторы</span>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agencyOnly}
                      onChange={(e) => setAgencyOnly(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-xs font-bold text-slate-200">Только NovaBoost Agency</span>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={kycOnly}
                      onChange={(e) => setKycOnly(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-xs font-bold text-slate-200">Верифицирован (KYC)</span>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tiktokShopActiveRequired}
                      onChange={(e) => setTiktokShopActiveRequired(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-xs font-bold text-slate-200">Подключен TikTok Shop</span>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={readyToReceivePhysicalGoods}
                      onChange={(e) => setReadyToReceivePhysicalGoods(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-xs font-bold text-slate-200">Готов принимать физический товар</span>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={readyForOfflineEvents}
                      onChange={(e) => setReadyForOfflineEvents(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-xs font-bold text-slate-200">Готов посещать офлайн заведения</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: География */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Globe className="w-5 h-5 text-cyan-400" />
                  <span>Шаг 4. География, Языки и Часовой пояс</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Целевые Страны (через запятую)</label>
                  <input
                    type="text"
                    value={targetCountries.join(', ')}
                    onChange={(e) => setTargetCountries(e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                    placeholder="Казахстан, Узбекистан, Кыргызстан, ОАЭ"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
                  />
                  <p className="text-[10px] text-slate-400">Стримеры из выбранных регионов первыми увидят кампанию.</p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Часовой Пояс Эфиров</label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
                  >
                    <option value="UTC+5 (Алматы / Ташкент)">UTC+5 (Алматы, Астана, Ташкент)</option>
                    <option value="UTC+3 (Москва / Стамбул)">UTC+3 (Москва, Стамбул, Минск)</option>
                    <option value="UTC+4 (Дубай / Баку)">UTC+4 (Дубай, Баку, Тбилиси)</option>
                    <option value="Глобально / Любой">Глобально / Любой часовой пояс</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Формат рекламной интеграции */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-cyan-400" />
                  <span>Шаг 5. Формат рекламной интеграции (Выберите несколько)</span>
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {INTEGRATION_FORMATS.map((fmt) => {
                  const isSelected = selectedFormats.some(f => f.format === fmt);
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => handleToggleFormat(fmt)}
                      className={`p-3 rounded-2xl border text-left text-xs font-bold transition-all flex items-center justify-between ${
                        isSelected 
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-md' 
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>{fmt}</span>
                      {isSelected && <Check className="w-4 h-4 text-cyan-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Requirement per format */}
              {selectedFormats.length > 0 && (
                <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                  <h4 className="text-xs font-bold text-slate-300">Дополнительные требования к выбранным форматам:</h4>
                  <div className="space-y-3">
                    {selectedFormats.map((f) => (
                      <div key={f.format} className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
                        <span className="w-48 text-xs font-bold text-cyan-400 shrink-0">{f.format}:</span>
                        <input
                          type="text"
                          value={f.requirements}
                          onChange={(e) => handleUpdateFormatReq(f.format, e.target.value)}
                          placeholder="Скрипт, текст или специальные условия..."
                          className="flex-1 w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* DYNAMIC SCENARIO PARAMETERS PANEL (TZ 4.2) */}
              <div className="p-5 rounded-3xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-cyan-400" />
                    <span>Параметры Сценария: {SCENARIO_TYPES_CONFIG.find(s => s.id === scenarioType)?.title}</span>
                  </h4>
                  <span className="text-[10px] text-slate-400 font-mono">ТЗ №4.2 Настройки</span>
                </div>

                {/* SCENARIO 1: LIVE */}
                {scenarioType === 'live_integration' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Мин. длительность эфира (мин)</label>
                        <input
                          type="number"
                          value={minLiveDurationMinutes}
                          onChange={(e) => setMinLiveDurationMinutes(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Обязательных упоминаний</label>
                        <input
                          type="number"
                          value={mandatoryMentionsCount}
                          onChange={(e) => setMandatoryMentionsCount(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Тайминг начала интеграции</label>
                        <select
                          value={startTiming}
                          onChange={(e: any) => setStartTiming(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none"
                        >
                          <option value="immediate">Сразу с первой минуты</option>
                          <option value="after_15m">Через 15 минут после старта</option>
                          <option value="after_30m">Через 30 минут после старта</option>
                          <option value="flexible">На усмотрение стримера</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Повторы разрешены</label>
                        <button
                          type="button"
                          onClick={() => setRepeatMentionsAllowed(!repeatMentionsAllowed)}
                          className={`w-full py-2 rounded-xl text-xs font-bold transition-colors ${repeatMentionsAllowed ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'bg-slate-900 text-slate-500 border border-slate-800'}`}
                        >
                          {repeatMentionsAllowed ? 'Да, разрешено' : 'Нет, ровно 1 раз'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* SCENARIO 2: VIDEO */}
                {scenarioType === 'video_integration' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Хронометраж ролика (сек)</label>
                        <input
                          type="number"
                          value={minVideoDurationSec}
                          onChange={(e) => setMinVideoDurationSec(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Формат Видео</label>
                        <select
                          value={videoAspect}
                          onChange={(e: any) => setVideoAspect(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none"
                        >
                          <option value="vertical_9_16">9:16 Вертикальное (Shorts/TikTok)</option>
                          <option value="horizontal_16_9">16:9 Горизонтальное</option>
                          <option value="any">Любой формат</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Срок публикации (дней)</label>
                        <input
                          type="number"
                          value={publicationDeadlineDays}
                          onChange={(e) => setPublicationDeadlineDays(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Обязательные кадры / ракурсы</label>
                        <input
                          type="text"
                          value={mandatoryShotsText}
                          onChange={(e) => setMandatoryShotsText(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Обязательные фразы голосом</label>
                        <input
                          type="text"
                          value={mandatoryPhrasesText}
                          onChange={(e) => setMandatoryPhrasesText(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* SCENARIO 3: CONTENT CREATOR */}
                {scenarioType === 'content_creator' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Тип Авторского Контента</label>
                        <select
                          value={contentType}
                          onChange={(e: any) => setContentType(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none"
                        >
                          <option value="review">Подробный Обзор Продукта</option>
                          <option value="unboxing">Распаковка & Первые Эмоции</option>
                          <option value="comparison">Сравнение с конкурентами</option>
                          <option value="tutorial">Инструкция / Туториал</option>
                          <option value="reaction">Реакция / Челлендж</option>
                          <option value="educational">Образовательный ролик</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Желаемый Эмоциональный Эффект</label>
                        <input
                          type="text"
                          value={desiredOutcome}
                          onChange={(e) => setDesiredOutcome(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* SCENARIO 4: GAME INTEGRATION */}
                {scenarioType === 'game_integration' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Название Игры</label>
                        <input
                          type="text"
                          value={gameName}
                          onChange={(e) => setGameName(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Ссылка на Скачивание</label>
                        <input
                          type="text"
                          value={gameLink}
                          onChange={(e) => setGameLink(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Минут Геймплея в Эфире</label>
                        <input
                          type="number"
                          value={requiredGameplayMinutes}
                          onChange={(e) => setRequiredGameplayMinutes(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Механики для Демонстрации</label>
                        <input
                          type="text"
                          value={demonstrateMechanicsText}
                          onChange={(e) => setDemonstrateMechanicsText(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Игровой Промокод</label>
                        <input
                          type="text"
                          value={gamePromoCode}
                          onChange={(e) => setGamePromoCode(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* SCENARIO 5: TIKTOK SHOP */}
                {scenarioType === 'tiktok_shop' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Название Товара в Магазине</label>
                        <input
                          type="text"
                          value={shopProductName}
                          onChange={(e) => setShopProductName(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Ссылка на Карточку TikTok Shop</label>
                        <input
                          type="text"
                          value={shopProductUrl}
                          onChange={(e) => setShopProductUrl(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Целевое Кол-во Кликов</label>
                        <input
                          type="number"
                          value={mandatoryClicksGoal}
                          onChange={(e) => setMandatoryClicksGoal(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* SCENARIO 6: APP PROMOTION */}
                {scenarioType === 'app_promotion' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">App Store URL</label>
                        <input
                          type="text"
                          value={appStoreUrl}
                          onChange={(e) => setAppStoreUrl(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Google Play URL</label>
                        <input
                          type="text"
                          value={playStoreUrl}
                          onChange={(e) => setPlayStoreUrl(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* SCENARIO 7: WEBSITE PROMOTION */}
                {scenarioType === 'website_promotion' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">URL Веб-сайта / Сервиса</label>
                        <input
                          type="text"
                          value={websiteUrl}
                          onChange={(e) => setWebsiteUrl(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Веб-промокод</label>
                        <input
                          type="text"
                          value={webPromoCode}
                          onChange={(e) => setWebPromoCode(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* SCENARIO 8: OFFLINE BUSINESS */}
                {scenarioType === 'offline_business' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[10px] font-bold text-slate-300">Точный Адрес Заведения / Ивента</label>
                        <input
                          type="text"
                          value={venueAddress}
                          onChange={(e) => setVenueAddress(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300">Радиус Локации (км)</label>
                        <input
                          type="number"
                          value={geoRadiusKm}
                          onChange={(e) => setGeoRadiusKm(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 6: Материалы рекламодателя */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Upload className="w-5 h-5 text-cyan-400" />
                  <span>Шаг 6. Материалы рекламодателя (Брендбук, Логотипы, Видео)</span>
                </h3>
              </div>

              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold text-slate-300">Прикрепленные материалы:</h4>
                <div className="space-y-2">
                  {materials.map((mat, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <FileText className="w-4 h-4 text-cyan-400" />
                        <div>
                          <p className="text-xs font-bold text-white">{mat.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{mat.type} • {mat.url}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleRemoveMaterial(idx)}
                        className="text-red-400 hover:text-red-300 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-800">
                  <input
                    type="text"
                    value={newMatName}
                    onChange={(e) => setNewMatName(e.target.value)}
                    placeholder="Название файла / баннера"
                    className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none"
                  />
                  <input
                    type="text"
                    value={newMatUrl}
                    onChange={(e) => setNewMatUrl(e.target.value)}
                    placeholder="URL ссылки на файл (Google Drive / DropBox)"
                    className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddMaterial}
                    className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Добавить Материал</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: Работа с товаром */}
          {currentStep === 7 && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Package className="w-5 h-5 text-cyan-400" />
                  <span>Шаг 7. Работа с физическим товаром & Логистика</span>
                </h3>
              </div>

              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white">Предоставляется ли товар стримеру?</h4>
                    <p className="text-xs text-slate-400">Нужно ли отправлять физический образец товара автору для распаковки или обзора.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setProductProvided(true)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold ${productProvided ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-400'}`}
                    >
                      Да
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductProvided(false)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold ${!productProvided ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-400'}`}
                    >
                      Нет
                    </button>
                  </div>
                </div>

                {productProvided && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Количество Экземпляров на Стримера</label>
                      <input
                        type="number"
                        value={productUnitsCount}
                        onChange={(e) => setProductUnitsCount(Number(e.target.value))}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Оценочная Стоимость Товара ($)</label>
                      <input
                        type="number"
                        value={productUnitCost}
                        onChange={(e) => setProductUnitCost(Number(e.target.value))}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Способ Доставки</label>
                      <input
                        type="text"
                        value={productShippingMethod}
                        onChange={(e) => setProductShippingMethod(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Кто Оплачивает Доставку?</label>
                      <select
                        value={productShippingPayer}
                        onChange={(e) => setProductShippingPayer(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none"
                      >
                        <option value="Рекламодатель">Рекламодатель (Бренд)</option>
                        <option value="Стример">Стример</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Сроки Отправки (дней)</label>
                      <input
                        type="number"
                        value={productDispatchDays}
                        onChange={(e) => setProductDispatchDays(Number(e.target.value))}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Требуется ли возврат товара?</label>
                      <select
                        value={productRequiresReturn ? 'yes' : 'no'}
                        onChange={(e) => setProductRequiresReturn(e.target.value === 'yes')}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none"
                      >
                        <option value="no">Нет, остается стримеру в подарок</option>
                        <option value="yes">Да, требуются обратная отправка после эфиров</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 8: Модель оплаты */}
          {currentStep === 8 && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-cyan-400" />
                  <span>Шаг 8. Модель оплаты & Вознаграждения</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
                {EXTENDED_PAYMENT_MODELS_CONFIG.map((m) => {
                  const IconComp = m.icon;
                  const isSel = paymentModelType === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentModelType(m.id as any)}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        isSel
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-lg'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <IconComp className={`w-4 h-4 ${isSel ? 'text-cyan-400' : 'text-slate-500'}`} />
                        <span className="font-bold text-xs text-white">{m.label}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-tight">{m.desc}</p>
                    </button>
                  );
                })}
              </div>

              <div className="p-6 rounded-3xl bg-slate-950 border border-slate-800 space-y-4">
                {paymentModelType === 'fixed' && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300">Фиксированное вознаграждение каждому стримеру ($)</label>
                    <input
                      type="number"
                      value={fixedAmount}
                      onChange={(e) => setFixedAmount(Number(e.target.value))}
                      className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 font-mono text-cyan-400 font-black text-lg outline-none"
                    />
                  </div>
                )}

                {paymentModelType === 'ccv_tiered' && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-300">Шкала выплат в зависимости от среднего CCV:</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {ccvTiers.map((t, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-slate-300">{t.rangeLabel}:</span>
                          <span className="text-xs font-mono font-black text-emerald-400">${t.payout} USD</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {paymentModelType === 'follower_tiered' && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-300">Шкала выплат в зависимости от охвата подписчиков:</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {followerTiers.map((t, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-slate-300">{t.label}:</span>
                          <span className="text-xs font-mono font-black text-emerald-400">${t.payout} USD</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {paymentModelType === 'performance' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Целевое Действие (Метрика)</label>
                      <input
                        type="text"
                        value={performanceMetric}
                        onChange={(e) => setPerformanceMetric(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Ставка за метрику ($)</label>
                      <input
                        type="number"
                        value={performanceRate}
                        onChange={(e) => setPerformanceRate(Number(e.target.value))}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                      />
                    </div>
                  </div>
                )}

                {paymentModelType === 'hybrid' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Базовая Фиксированная Выплата ($)</label>
                      <input
                        type="number"
                        value={hybridBase}
                        onChange={(e) => setHybridBase(Number(e.target.value))}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Бонус за каждые +10 CCV сверх базового ($)</label>
                      <input
                        type="number"
                        value={hybridBonusPerCCV}
                        onChange={(e) => setHybridBonusPerCCV(Number(e.target.value))}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 9: Ограничение бюджета */}
          {currentStep === 9 && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-cyan-400" />
                  <span>Шаг 9. Контроль & Ограничение бюджета</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Общий Бюджет Кампании (USD)</label>
                  <input
                    type="number"
                    value={totalBudget}
                    onChange={(e) => setTotalBudget(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-cyan-400 font-black text-xl outline-none"
                  />
                </div>

                <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="text-xs font-bold text-white">Автоматический стоп при лимите</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Прекращать приём авторов при достижении заблокированной суммы.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoStopBudget}
                    onChange={(e) => setAutoStopBudget(e.target.checked)}
                    className="w-5 h-5 accent-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  <p className="text-[10px] font-mono text-slate-400 uppercase">Общий бюджет</p>
                  <p className="text-lg font-black text-white mt-1">${totalBudget.toLocaleString()}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  <p className="text-[10px] font-mono text-slate-400 uppercase">Зарезервировано</p>
                  <p className="text-lg font-black text-cyan-400 mt-1">${totalBudget.toLocaleString()}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  <p className="text-[10px] font-mono text-slate-400 uppercase">Осталось средств</p>
                  <p className="text-lg font-black text-emerald-400 mt-1">$0</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  <p className="text-[10px] font-mono text-slate-400 uppercase">Прогнозируемый расход</p>
                  <p className="text-lg font-black text-indigo-400 mt-1">${totalBudget.toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 10: Требования к выполнению */}
          {currentStep === 10 && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-cyan-400" />
                  <span>Шаг 10. Требования к выполнению эфира</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Мин. Длительность Интеграции</label>
                  <select
                    value={minDurationMinutes}
                    onChange={(e) => setMinDurationMinutes(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs outline-none"
                  >
                    <option value={3}>не менее 3 минут</option>
                    <option value={10}>не менее 10 минут</option>
                    <option value={30}>не менее 30 минут</option>
                    <option value={60}>весь эфир (1 час+)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Мин. Количество Упоминаний Бренда</label>
                  <select
                    value={minMentionsCount}
                    onChange={(e) => setMinMentionsCount(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs outline-none"
                  >
                    <option value={1}>не менее 1 раза</option>
                    <option value={3}>не менее 3 раз</option>
                    <option value={5}>не менее 5 раз</option>
                    <option value={10}>не менее 10 раз за стрим</option>
                  </select>
                </div>
              </div>

              {/* Mandatory elements */}
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <label className="text-xs font-bold text-slate-300">Обязательные Элементы Интеграции:</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    'Показать товар в кадре',
                    'Произнести промокод голосом',
                    'Закрепить комментарий в чате',
                    'Разместить QR-код на экране',
                    'Открыть сайт во время трансляции',
                    'Продемонстрировать приложение'
                  ].map((elem) => (
                    <label key={elem} className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={mandatoryElements.includes(elem)}
                        onChange={() => handleToggleMandatory(elem)}
                        className="w-4 h-4 accent-cyan-500"
                      />
                      <span className="text-xs font-bold text-slate-200">{elem}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Cooperation Conditions Constructor (TZ 4.2) */}
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <label className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  <span>Условия Сотрудничества & Безопасности (ТЗ №4.2):</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ndaRequired}
                      onChange={(e) => setNdaRequired(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-xs font-bold text-slate-200">Подписание NDA</span>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preApproveScriptRequired}
                      onChange={(e) => setPreApproveScriptRequired(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-xs font-bold text-slate-200">Согласование сценария</span>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preApproveVideoRequired}
                      onChange={(e) => setPreApproveVideoRequired(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-xs font-bold text-slate-200">Согласование готового видео</span>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={deleteContentAfterCampaign}
                      onChange={(e) => setDeleteContentAfterCampaign(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-xs font-bold text-slate-200">Удалить контент после кампании</span>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mandatoryBrandbook}
                      onChange={(e) => setMandatoryBrandbook(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-xs font-bold text-slate-200">Соблюдение брендбука</span>
                  </label>

                  <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-xs font-bold text-slate-300">Запрет конкурентов (дней):</span>
                    <input
                      type="number"
                      value={nonCompeteDays}
                      onChange={(e) => setNonCompeteDays(Number(e.target.value))}
                      className="w-16 px-2 py-1 rounded bg-slate-950 border border-slate-800 text-white text-xs font-mono outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 11: Проверка выполнения */}
          {currentStep === 11 && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-cyan-400" />
                  <span>Шаг 11. Способы проверки и валидации отчетов</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { id: 'euler_stream', title: 'Автоматически через Euler Stream', desc: 'Телеметрия в реальном времени, распознавание баннеров и упоминаний' },
                  { id: 'ai_vod', title: 'Автоматически через AI-анализ VOD', desc: 'Компьютерное зрение и Speech-to-Text расшифровка видеозаписи' },
                  { id: 'manual_moderator', title: 'Вручную модератором NovaBoost', desc: 'Проверка спорных моментов и финальное подтверждение командой' },
                  { id: 'manual_advertiser', title: 'Вручную рекламодателем', desc: 'Вы лично утверждаете каждый отчет перед списанием с эскроу' }
                ].map((m) => {
                  const isChecked = verificationMethods.includes(m.id as any);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleToggleVerification(m.id as any)}
                      className={`p-4 rounded-2xl border text-left transition-all ${
                        isChecked
                          ? 'bg-cyan-500/20 border-cyan-500 text-white shadow-lg'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <div className="font-bold text-xs text-cyan-300 flex items-center justify-between">
                        <span>{m.title}</span>
                        {isChecked && <Check className="w-4 h-4 text-cyan-400" />}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">{m.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 12: Предварительный расчёт кампании */}
          {currentStep === 12 && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-cyan-400" />
                  <span>Шаг 12. Предварительный расчёт & Публикация</span>
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  <p className="text-[10px] font-mono text-slate-400 uppercase">Бюджет Кампании</p>
                  <p className="text-xl font-black text-white mt-1">${totalBudget.toLocaleString()}</p>
                </div>

                <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
                  <p className="text-[10px] font-mono text-indigo-400 uppercase font-bold">Депозит Эскроу</p>
                  <p className="text-xl font-black text-indigo-300 mt-1">100% Защищен</p>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                  <p className="text-[10px] font-mono text-emerald-400 uppercase font-bold">Статус Выплат</p>
                  <p className="text-xl font-black text-emerald-400 mt-1">По Факту ТЗ</p>
                </div>

                <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20">
                  <p className="text-[10px] font-mono text-cyan-400 uppercase font-bold">Подходящих Стримеров</p>
                  <p className="text-xl font-black text-cyan-300 mt-1">~{estimatedStreamersCount} авторов</p>
                </div>
              </div>

              <div className="p-6 rounded-3xl bg-slate-950 border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">Прогноз Эффективности & Охвата:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <p className="text-[10px] text-slate-400 font-mono">Ожидаемый Охват (Reach)</p>
                    <p className="text-base font-bold text-white mt-0.5">~{estimatedReach.toLocaleString()} зрителей</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <p className="text-[10px] text-slate-400 font-mono">Прогноз Просмотров (Views)</p>
                    <p className="text-base font-bold text-white mt-0.5">~{estimatedViews.toLocaleString()} показов</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <p className="text-[10px] text-slate-400 font-mono">Прогноз CPM</p>
                    <p className="text-base font-bold text-cyan-400 mt-0.5">${estimatedCPM} USD</p>
                  </div>
                </div>
              </div>

              {/* Policy Check */}
              <div className="p-5 rounded-2xl bg-red-950/30 border border-red-500/30 space-y-3">
                <div className="flex items-center gap-2 text-red-400 font-bold text-xs">
                  <AlertTriangle className="w-4 h-4" />
                  <span>TikTok Ads Policy Compliance Check</span>
                </div>
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prohibitedAcknowledged}
                    onChange={(e) => setProhibitedAcknowledged(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-red-500"
                  />
                  <span className="text-xs text-white font-bold">
                    Я подтверждаю, что кампания не содержит казино, гемблинга, вейпов или запрещенных финансовых услуг.
                  </span>
                </label>
              </div>
            </div>
          )}

        </div>

        {/* WIZARD FOOTER NAVIGATION */}
        <div className="p-6 border-t border-slate-800 bg-slate-950/90 flex items-center justify-between shrink-0">
          <button
            type="button"
            disabled={currentStep === 1}
            onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center gap-1.5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Назад</span>
          </button>

          {currentStep < 12 ? (
            <button
              type="button"
              onClick={() => setCurrentStep(prev => Math.min(12, prev + 1))}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 transition-all"
            >
              <span>Далее ({currentStep}/12)</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!prohibitedAcknowledged}
              onClick={handlePublishCampaign}
              className={`px-8 py-3 rounded-2xl font-black text-slate-950 text-xs flex items-center gap-2 shadow-2xl transition-all ${
                prohibitedAcknowledged 
                  ? 'bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-400 hover:scale-105 cursor-pointer' 
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Опубликовать Кампанию и Заблокировать Средства в Escrow (${totalBudget.toLocaleString()})</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
