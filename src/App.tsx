/**
 * NovaBoost Brand Connect (ad.novaboost.club)
 * Specialized Marketplace & Escrow Platform for TikTok LIVE Streamers & Brands
 */

import React, { useState, useEffect } from 'react';
import { 
  UserRole, 
  LanguageCode, 
  CurrencyCode, 
  Campaign, 
  StreamerProfile, 
  CampaignApplication, 
  UserRegistrationData,
  AuthUser 
} from './types';
import { LANGUAGES } from './i18n/translations';

// Components
import { Navbar } from './components/Navbar';
import { FloatingBackgroundCards } from './components/FloatingBackgroundCards';
import { HeroSection } from './components/HeroSection';
import { CampaignsMarketplace } from './components/CampaignsMarketplace';
import { AiBrandMatchModal } from './components/AiBrandMatchModal';
import { GlobalCoverageMap } from './components/GlobalCoverageMap';
import { BrandDashboard } from './components/BrandDashboard';
import { StreamerDashboard } from './components/StreamerDashboard';
import { AdminModerationHub } from './components/AdminModerationHub';
import { HowItWorks } from './components/HowItWorks';
import { ValuePropositions } from './components/ValuePropositions';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { UserProfileModal } from './components/UserProfileModal';
import { StreamerProfilePage } from './components/StreamerProfilePage';
import { AdvertiserProfilePage } from './components/AdvertiserProfilePage';
import { SEOHead } from './components/SEOHead';
import { auth, db, doc, getDoc, setDoc, updateDoc, collection, onSnapshot, signOut, onAuthStateChanged, sanitizeData } from './lib/firebase';

export default function App() {
  // Authentication State (Starts strictly NULL - no pre-logged-in user)
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);

  const [currentRole, setCurrentRole] = useState<UserRole>('advertiser');
  const [currentLang, setCurrentLang] = useState<LanguageCode>('ru');
  const [currentCurrency, setCurrentCurrency] = useState<CurrencyCode>('USD');
  const [activeTab, setActiveTab] = useState<string>('hero');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  // App Stores
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [registeredStreamers, setRegisteredStreamers] = useState<StreamerProfile[]>([]);
  const [applications, setApplications] = useState<CampaignApplication[]>([]);
  const [escrowBalance, setEscrowBalance] = useState<number>(0);

  // Profile Modal State
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Synchronize Firebase Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const userDocSnap = await getDoc(doc(db, 'users', fbUser.uid));
          if (userDocSnap.exists()) {
            const userData = userDocSnap.data();
            const user: AuthUser = {
              id: fbUser.uid,
              fullName: userData.fullName || fbUser.displayName || 'Пользователь NovaBoost',
              email: userData.email || fbUser.email || '',
              emailVerified: fbUser.emailVerified ?? userData.emailVerified ?? false,
              role: userData.role || 'streamer',
              status: userData.status || 'active',
              createdAt: userData.createdAt,
              lastLoginAt: userData.lastLoginAt,
              language: userData.language || 'ru',
              currency: userData.currency || 'USD',
              country: userData.country || 'СНГ',
              timezone: userData.timezone || 'UTC+3',
              avatar: userData.avatarUrl || fbUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${fbUser.uid}`,
              avatarUrl: userData.avatarUrl || fbUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${fbUser.uid}`,
              tikTokHandle: userData.tikTokHandle || '',
              companyName: userData.companyName || '',
              businessType: userData.businessType || '',
              bio: userData.bio || ''
            };
            setAuthUser(user);
            setCurrentRole(userData.role || 'streamer');
            if (userData.language) setCurrentLang(userData.language as LanguageCode);
            if (userData.currency) setCurrentCurrency(userData.currency as CurrencyCode);

            // Auto-redirect to role cabinet after login
            const role = userData.role || 'streamer';
            if (role === 'streamer') {
              setActiveTab('streamer_dashboard');
            } else if (role === 'advertiser' || role === 'agency') {
              setActiveTab('brand_dashboard');
            } else if (role === 'admin' || role === 'moderator') {
              setActiveTab('admin_hub');
            }
          } else {
            const user: AuthUser = {
              id: fbUser.uid,
              fullName: fbUser.displayName || 'Пользователь Google',
              email: fbUser.email || '',
              role: 'streamer',
              tikTokHandle: `@${fbUser.email?.split('@')[0] || 'user'}`
            };
            setAuthUser(user);
            setActiveTab('streamer_dashboard');
          }
        } catch (e) {
          console.warn("Error fetching user profile from Firestore:", e);
        }
      } else {
        setAuthUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // Real-time Firestore Sync for Campaigns
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'campaigns'), (snapshot) => {
      const list: Campaign[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        list.push({ id: docSnap.id, ...data } as Campaign);
      });
      list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      setCampaigns(list);
    }, (err) => {
      console.warn("Firestore campaigns sync error:", err);
    });
    return () => unsub();
  }, []);

  // Real-time Firestore Sync for Applications
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'applications'), (snapshot) => {
      const list: CampaignApplication[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        list.push({ id: docSnap.id, ...data } as CampaignApplication);
      });
      list.sort((a, b) => new Date(b.appliedAt || 0).getTime() - new Date(a.appliedAt || 0).getTime());
      setApplications(list);
    }, (err) => {
      console.warn("Firestore applications sync error:", err);
    });
    return () => unsub();
  }, []);

  // Real-time Firestore Sync for Streamers
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'users'), (snapshot) => {
      const streamersList: StreamerProfile[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.role === 'streamer') {
          const cleanHandle = (data.tikTokHandle || data.email?.split('@')[0] || docSnap.id).replace(/^@/, '');
          streamersList.push({
            id: docSnap.id,
            name: data.fullName || `@${cleanHandle}`,
            handle: `@${cleanHandle}`,
            avatar: data.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanHandle}`,
            verified: true,
            primaryPlatform: 'tiktok_live',
            primaryCategory: data.nicheCategory || 'Общение & Лайв',
            country: data.country || 'СНГ',
            languages: [data.language || 'ru'],
            avgViewers: Number(data.avgCcv) || 0,
            followers: Number(data.followers) || 0,
            engagementRate: 6.5,
            rating: 5.0,
            reviewsCount: 0,
            completedDeals: 0,
            totalEarned: 0,
            bio: data.bio || `TikTok автор (@${cleanHandle})`,
            isLive: false,
            channels: [
              {
                platform: 'tiktok_live',
                url: `https://tiktok.com/@${cleanHandle}`,
                followers: Number(data.followers) || 0,
                avgCCV: Number(data.avgCcv) || 0
              }
            ]
          });
        }
      });
      setRegisteredStreamers(streamersList);
    }, (err) => {
      console.warn("Firestore streamers sync error:", err);
    });
    return () => unsub();
  }, []);

  // Registration Modal State
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // AI Brand Match Modal State
  const [aiMatchCampaign, setAiMatchCampaign] = useState<Campaign | null>(null);

  // Browser Language Auto-Detection
  useEffect(() => {
    const browserLang = navigator.language.toLowerCase();
    if (browserLang.startsWith('ru')) setCurrentLang('ru');
    else if (browserLang.startsWith('de')) setCurrentLang('de');
    else if (browserLang.startsWith('fr')) setCurrentLang('fr');
    else if (browserLang.startsWith('es')) setCurrentLang('es');
    else if (browserLang.startsWith('pt')) setCurrentLang('pt');
    else if (browserLang.startsWith('it')) setCurrentLang('it');
    else if (browserLang.startsWith('tr')) setCurrentLang('tr');
    else if (browserLang.startsWith('ar')) setCurrentLang('ar');
    else if (browserLang.startsWith('hi')) setCurrentLang('hi');
    else if (browserLang.startsWith('ja')) setCurrentLang('ja');
    else if (browserLang.startsWith('ko')) setCurrentLang('ko');
    else if (browserLang.startsWith('zh')) setCurrentLang('zh');
    else setCurrentLang('ru'); // Default to Russian as requested by user
  }, []);

  // Sync RTL / LTR document direction for Arabic support
  useEffect(() => {
    const langObj = LANGUAGES.find(l => l.code === currentLang);
    if (langObj && langObj.dir === 'rtl') {
      document.documentElement.dir = 'rtl';
    } else {
      document.documentElement.dir = 'ltr';
    }
  }, [currentLang]);

  // Periodic Euler Stream Webhook live status check
  useEffect(() => {
    const checkLiveStatuses = async () => {
      try {
        const res = await fetch('/api/streamers/live-status');
        if (res.ok) {
          const liveMap = await res.json();
          setRegisteredStreamers(prev => prev.map(s => {
            const clean = s.handle.replace(/^@/, '').toLowerCase();
            if (liveMap[clean]) {
              return {
                ...s,
                isLive: liveMap[clean].isLive,
                liveCcv: liveMap[clean].ccv,
                liveTitle: liveMap[clean].title
              };
            }
            return s;
          }));
        }
      } catch (err) {
        // Ignore fetch errors during build/SSR
      }
    };

    checkLiveStatuses();
    const interval = setInterval(checkLiveStatuses, 6000);
    return () => clearInterval(interval);
  }, []);

  // Handle user login / registration
  const handleAuthSuccess = (data: UserRegistrationData) => {
    const user: AuthUser = {
      id: `usr-${Date.now()}`,
      fullName: data.fullName || 'Пользователь NovaBoost',
      email: data.email,
      role: data.role,
      tikTokHandle: data.tikTokHandle,
      companyName: data.companyName
    };

    setAuthUser(user);
    setCurrentRole(data.role);

    // If streamer registered, register their official profile
    if (data.role === 'streamer') {
      const cleanHandle = (data.tikTokHandle || '').replace(/^@/, '');
      const newStreamer: StreamerProfile = {
        id: `str-${Date.now()}`,
        name: data.fullName || `@${cleanHandle}`,
        handle: `@${cleanHandle}`,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanHandle || 'streamer'}`,
        verified: true,
        primaryPlatform: 'tiktok_live',
        primaryCategory: data.nicheCategory || 'Общение & Лайв',
        country: data.city || 'СНГ',
        languages: ['ru'],
        avgViewers: data.tikTokAvgCcv || 0,
        followers: data.tikTokFollowers || 0,
        engagementRate: 6.5,
        rating: 5.0,
        reviewsCount: 0,
        completedDeals: 0,
        totalEarned: 0,
        bio: `TikTok автор (${data.nicheCategory || 'Игры, Общение'}).`,
        isLive: false,
        channels: [
          {
            platform: 'tiktok_live',
            url: `https://tiktok.com/@${cleanHandle}`,
            followers: data.tikTokFollowers || 0,
            avgCCV: data.tikTokAvgCcv || 0
          }
        ]
      };

      setRegisteredStreamers(prev => {
        const exists = prev.some(s => s.handle.toLowerCase() === newStreamer.handle.toLowerCase());
        if (exists) return prev;
        return [newStreamer, ...prev];
      });

      setActiveTab('streamer_dashboard');
    } else if (data.role === 'advertiser' || data.role === 'agency') {
      setActiveTab('brand_dashboard');
    } else if (data.role === 'admin') {
      setActiveTab('admin_hub');
    }

    setIsAuthModalOpen(false);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn("Sign out error:", e);
    }
    setAuthUser(null);
    setActiveTab('hero');
  };

  // Handle new campaign creation from Brand Dashboard
  const handleCreateCampaign = async (newCmp: Campaign) => {
    setCampaigns(prev => [newCmp, ...prev]);
    setEscrowBalance(prev => prev + newCmp.budgetTotal);
    try {
      await setDoc(doc(db, 'campaigns', newCmp.id), sanitizeData(newCmp));
    } catch (err) {
      console.error("Error saving campaign to Firestore:", err);
    }
  };

  // Handle streamer campaign application
  const handleApplyToCampaign = async (campaign: Campaign, message: string, proposedPrice: number) => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      return;
    }

    const currentStreamer = registeredStreamers.find(s => s.handle.toLowerCase().includes((authUser.tikTokHandle || '').toLowerCase())) || {
      id: authUser.id,
      name: authUser.fullName,
      avatar: authUser.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${authUser.fullName}`,
      rating: 5.0
    };

    const newApp: CampaignApplication = {
      id: `app-${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      campaignId: campaign.id,
      campaignTitle: campaign.title,
      streamerId: currentStreamer.id,
      streamerName: currentStreamer.name,
      streamerAvatar: currentStreamer.avatar,
      streamerRating: currentStreamer.rating,
      proposedPrice,
      message,
      status: 'in_progress',
      appliedAt: new Date().toISOString(),
      escrowStatus: 'locked'
    };

    setApplications(prev => [newApp, ...prev]);
    try {
      await setDoc(doc(db, 'applications', newApp.id), sanitizeData(newApp));
    } catch (err) {
      console.error("Error saving application to Firestore:", err);
    }
  };

  // Handle proof submission
  const handleSubmitProof = async (appId: string, proofUrl: string, proofNotes: string) => {
    const updatedFields = {
      status: 'proof_submitted' as const,
      proofUrl,
      proofNotes,
      proofSubmittedAt: new Date().toISOString()
    };
    setApplications(apps => apps.map(a => {
      if (a.id === appId) {
        return { ...a, ...updatedFields };
      }
      return a;
    }));
    try {
      await updateDoc(doc(db, 'applications', appId), sanitizeData(updatedFields));
    } catch (err) {
      console.error("Error updating proof in Firestore:", err);
    }
  };

  // Handle application acceptance / escrow payout release
  const handleApproveApplication = async (appId: string) => {
    const updatedFields = {
      status: 'paid' as const,
      escrowStatus: 'released' as const
    };
    setApplications(apps => apps.map(a => {
      if (a.id === appId) {
        return { ...a, ...updatedFields };
      }
      return a;
    }));
    try {
      await updateDoc(doc(db, 'applications', appId), sanitizeData(updatedFields));
    } catch (err) {
      console.error("Error approving application in Firestore:", err);
    }
  };

  // Handle streamer instant payout request
  const handleRequestPayout = (amount: number) => {
    // Payout logic
  };

  // Active streamer for dashboard
  const activeStreamerProfile: StreamerProfile = (authUser && registeredStreamers.find(s => s.handle.toLowerCase().includes((authUser.tikTokHandle || '').toLowerCase()))) || {
    id: `str-me`,
    name: authUser?.fullName || 'TikTok Автор',
    handle: authUser?.tikTokHandle ? `@${authUser.tikTokHandle.replace(/^@/, '')}` : '@author',
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${authUser?.fullName || 'author'}`,
    verified: true,
    primaryPlatform: 'tiktok_live',
    primaryCategory: 'TikTok LIVE',
    country: 'СНГ',
    languages: ['ru'],
    avgViewers: 0,
    followers: 0,
    engagementRate: 5.0,
    rating: 5.0,
    reviewsCount: 0,
    completedDeals: 0,
    totalEarned: 0,
    bio: 'TikTok Стример',
    isLive: false,
    channels: [
      {
        platform: 'tiktok_live',
        url: authUser?.tikTokHandle ? `https://tiktok.com/@${authUser.tikTokHandle.replace(/^@/, '')}` : '#',
        followers: 0,
        avgCCV: 0
      }
    ]
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-slate-950 text-slate-100 font-sans selection:bg-pink-500 selection:text-white' : 'bg-slate-900 text-slate-100'} transition-colors duration-300 relative`}>
      
      {/* Dynamic SEO Title & Meta Description Handler */}
      <SEOHead activeTab={activeTab} lang={currentLang} />

      {/* Dynamic Background Animated Floating Cards */}
      <FloatingBackgroundCards />

      {/* Primary Sticky Header */}
      <Navbar
        authUser={authUser}
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        currentLang={currentLang}
        onLangChange={setCurrentLang}
        currentCurrency={currentCurrency}
        onCurrencyChange={setCurrentCurrency}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode(!isDarkMode)}
        escrowBalance={escrowBalance}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main View Router */}
      <main className="relative z-10">
        
        {/* HERO LANDING PAGE VIEW */}
        {activeTab === 'hero' && (
          <>
            <HeroSection
              currentLang={currentLang}
              currentCurrency={currentCurrency}
              campaigns={campaigns}
              onExploreClick={() => setActiveTab('marketplace')}
              onAiMatchClick={() => {
                if (campaigns.length > 0) setAiMatchCampaign(campaigns[0]);
                else setIsAuthModalOpen(true);
              }}
              onPostCampaignClick={() => {
                if (!authUser) setIsAuthModalOpen(true);
                else setActiveTab('brand_dashboard');
              }}
            />

            <CampaignsMarketplace
              campaigns={campaigns}
              currentLang={currentLang}
              currentCurrency={currentCurrency}
              onSelectCampaignForMatch={(cmp) => setAiMatchCampaign(cmp)}
              onApplyToCampaign={handleApplyToCampaign}
            />

            <HowItWorks currentLang={currentLang} />

            <ValuePropositions currentLang={currentLang} />

            <GlobalCoverageMap 
              currentLang={currentLang} 
              currentCurrency={currentCurrency} 
              campaigns={campaigns}
              onApplyCampaign={(cmp) => {
                setAiMatchCampaign(cmp);
              }}
            />

            <FaqSection currentLang={currentLang} />
          </>
        )}

        {/* MARKETPLACE VIEW */}
        {activeTab === 'marketplace' && (
          <CampaignsMarketplace
            campaigns={campaigns}
            currentLang={currentLang}
            currentCurrency={currentCurrency}
            onSelectCampaignForMatch={(cmp) => setAiMatchCampaign(cmp)}
            onApplyToCampaign={handleApplyToCampaign}
          />
        )}

        {/* AI BRAND MATCH DIRECT TAB VIEW */}
        {activeTab === 'aimatch' && (
          <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-3xl font-extrabold text-white">Умный Подбор TikTok Контрактов через AI</h2>
              <p className="text-sm text-slate-400 mt-2">
                Искусственный интеллект Gemini анализирует аудиторию, геолокацию, категорию и рассчитывает совместимость.
              </p>
            </div>

            <CampaignsMarketplace
              campaigns={campaigns}
              currentLang={currentLang}
              currentCurrency={currentCurrency}
              onSelectCampaignForMatch={(cmp) => setAiMatchCampaign(cmp)}
              onApplyToCampaign={handleApplyToCampaign}
            />
          </div>
        )}

        {/* BRAND / ADVERTISER DASHBOARD */}
        {activeTab === 'brand_dashboard' && (
          <BrandDashboard
            campaigns={campaigns}
            applications={applications}
            currentLang={currentLang}
            currentCurrency={currentCurrency}
            onCreateCampaign={handleCreateCampaign}
            onApproveApplication={handleApproveApplication}
            onOpenFullProfile={() => setActiveTab('advertiser_profile')}
          />
        )}

        {/* FULL ADVERTISER PROFILE PAGE (ТЗ №3) */}
        {activeTab === 'advertiser_profile' && (
          <AdvertiserProfilePage
            authUser={authUser}
            onUpdateUser={(updated) => setAuthUser(updated)}
            currentLang={currentLang}
          />
        )}

        {/* STREAMER / CREATOR DASHBOARD */}
        {activeTab === 'streamer_dashboard' && (
          <StreamerDashboard
            streamer={activeStreamerProfile}
            applications={applications}
            contracts={[]}
            currentLang={currentLang}
            currentCurrency={currentCurrency}
            onSubmitVodProof={handleSubmitProof}
            onRequestPayout={handleRequestPayout}
            onOpenFullProfile={() => setActiveTab('streamer_profile')}
          />
        )}

        {/* FULL STREAMER PROFILE PAGE (ТЗ №2) */}
        {activeTab === 'streamer_profile' && (
          <StreamerProfilePage
            authUser={authUser}
            onUpdateUser={(updated) => setAuthUser(updated)}
            currentLang={currentLang}
          />
        )}

        {/* ADMIN & COMPLIANCE MODERATION HUB */}
        {activeTab === 'admin_hub' && (
          <AdminModerationHub currentLang={currentLang} />
        )}

        {/* GLOBAL MAP VIEW */}
        {activeTab === 'global_map' && (
          <GlobalCoverageMap 
            currentLang={currentLang} 
            currentCurrency={currentCurrency} 
            campaigns={campaigns}
            onApplyCampaign={(cmp) => {
              setAiMatchCampaign(cmp);
            }}
          />
        )}

      </main>

      {/* REGISTRATION MODAL */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        lang={currentLang}
        onRegisterSuccess={handleAuthSuccess}
      />

      {/* USER PROFILE & ACCOUNT SETTINGS MODAL */}
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        authUser={authUser}
        onUpdateUser={(updated) => setAuthUser(updated)}
        currentLang={currentLang}
        onLangChange={setCurrentLang}
        currentCurrency={currentCurrency}
        onCurrencyChange={setCurrentCurrency}
      />

      {/* AI BRAND MATCH INTELLIGENCE MODAL */}
      {aiMatchCampaign && (
        <AiBrandMatchModal
          campaign={aiMatchCampaign}
          streamer={activeStreamerProfile}
          currentLang={currentLang}
          onClose={() => setAiMatchCampaign(null)}
          onProceedWithMatch={() => {
            handleApplyToCampaign(aiMatchCampaign, "Заявка через AI Brand Match с высоким скором совместимости.", Math.round(aiMatchCampaign.budgetTotal * 0.6));
            setAiMatchCampaign(null);
            setActiveTab('streamer_dashboard');
          }}
        />
      )}

      {/* Footer */}
      <Footer 
        currentLang={currentLang} 
        onLangChange={setCurrentLang} 
        onOpenStaffVacancies={() => setIsAuthModalOpen(true)}
      />

    </div>
  );
}
