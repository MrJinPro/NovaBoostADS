import React, { useState } from 'react';
import { 
  Globe, 
  Sparkles, 
  ShieldCheck, 
  Wallet, 
  UserCheck, 
  Sun, 
  Moon, 
  ChevronDown, 
  Menu, 
  X,
  Zap,
  UserPlus,
  LogIn,
  LogOut,
  Building2,
  User
} from 'lucide-react';
import { UserRole, LanguageCode, CurrencyCode, AuthUser } from '../types';
import { LANGUAGES, getTranslation } from '../i18n/translations';

interface NavbarProps {
  authUser: AuthUser | null;
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  currentLang: LanguageCode;
  onLangChange: (lang: LanguageCode) => void;
  currentCurrency: CurrencyCode;
  onCurrencyChange: (curr: CurrencyCode) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  escrowBalance: number;
  onOpenAuthModal: () => void;
  onOpenProfileModal?: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  authUser,
  currentRole,
  onRoleChange,
  currentLang,
  onLangChange,
  currentCurrency,
  onCurrencyChange,
  activeTab,
  setActiveTab,
  isDarkMode,
  onToggleTheme,
  escrowBalance,
  onOpenAuthModal,
  onOpenProfileModal,
  onLogout
}) => {
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const selectedLangInfo = LANGUAGES.find(l => l.code === currentLang) || LANGUAGES[0];

  const roleLabels: Record<UserRole, string> = {
    advertiser: 'Рекламодатель',
    streamer: 'TikTok Стример',
    agency: 'TikTok MCN Агентство',
    admin: 'Администратор NovaBoost',
    moderator: 'Модератор NovaBoost'
  };

  const currencies: CurrencyCode[] = ['USD', 'EUR', 'GBP', 'JPY', 'USDT', 'KZT', 'UAH', 'RUB'];

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-950/90 border-b border-slate-800/80 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        
        {/* Brand Logo & Domain */}
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setActiveTab('hero')} 
            className="flex items-center gap-3 group text-left focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 via-purple-600 to-cyan-400 p-0.5 shadow-lg shadow-pink-500/20 group-hover:shadow-pink-500/40 transition-all duration-300">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Zap className="w-5 h-5 text-pink-400 group-hover:scale-110 transition-transform duration-300" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl tracking-tight text-white group-hover:text-pink-400 transition-colors">
                  NovaBoost
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-pink-500/20 text-pink-400 border border-pink-500/30 font-mono tracking-wider">
                  TIKTOK LIVE
                </span>
              </div>
              <div className="text-[11px] text-slate-400 font-mono tracking-wider">
                ad.novaboost.club
              </div>
            </div>
          </button>

          {/* Primary Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 pl-4 border-l border-slate-800">
            <button
              onClick={() => setActiveTab('marketplace')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'marketplace'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
              }`}
            >
              {getTranslation(currentLang, 'exploreCampaigns')}
            </button>

            <button
              onClick={() => setActiveTab('aimatch')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'aimatch'
                  ? 'bg-gradient-to-r from-violet-600/30 to-indigo-600/30 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-300 hover:text-cyan-300 hover:bg-slate-900/60'
              }`}
            >
              <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span>{getTranslation(currentLang, 'aiBrandMatch')}</span>
            </button>

            {/* Role-based dashboard tab visible ONLY when authenticated */}
            {authUser && (currentRole === 'advertiser' || currentRole === 'agency') && (
              <>
                <button
                  onClick={() => setActiveTab('brand_dashboard')}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'brand_dashboard'
                      ? 'bg-slate-800 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
                  }`}
                >
                  Кабинет Рекламодателя
                </button>
                <button
                  onClick={() => setActiveTab('advertiser_profile')}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                    activeTab === 'advertiser_profile'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-cyan-400" />
                  <span>Профиль Рекламодателя</span>
                </button>
              </>
            )}

            {authUser && currentRole === 'streamer' && (
              <>
                <button
                  onClick={() => setActiveTab('streamer_dashboard')}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'streamer_dashboard'
                      ? 'bg-slate-800 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
                  }`}
                >
                  Кабинет Стримера
                </button>
                <button
                  onClick={() => setActiveTab('streamer_profile')}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                    activeTab === 'streamer_profile'
                      ? 'bg-pink-500/20 text-pink-300 border border-pink-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
                  }`}
                >
                  <User className="w-4 h-4 text-pink-400" />
                  <span>Профиль Стримера</span>
                </button>
              </>
            )}

            {authUser && currentRole === 'admin' && (
              <button
                onClick={() => setActiveTab('admin_hub')}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all text-amber-400 flex items-center gap-1.5 ${
                  activeTab === 'admin_hub' ? 'bg-amber-500/10 border border-amber-500/30' : ''
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Штаб Модерации</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab('global_map')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'global_map'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {getTranslation(currentLang, 'globalMap')}
            </button>
          </nav>
        </div>

        {/* Right Utility Controls */}
        <div className="hidden md:flex items-center gap-3">

          {/* Escrow Vault Indicator */}
          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
            <Wallet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Escrow Vault: ${escrowBalance.toLocaleString()} {currentCurrency}</span>
          </div>

          {/* Currency Switcher */}
          <div className="relative">
            <button
              onClick={() => {
                setCurrencyDropdownOpen(!currencyDropdownOpen);
                setLangDropdownOpen(false);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-mono text-slate-300"
            >
              <span className="text-cyan-400">$</span>
              <span>{currentCurrency}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {currencyDropdownOpen && (
              <div className="absolute right-0 mt-2 w-32 py-1.5 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl z-50">
                {currencies.map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      onCurrencyChange(c);
                      setCurrencyDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs font-mono flex items-center justify-between hover:bg-slate-800 ${
                      currentCurrency === c ? 'text-cyan-400 font-bold bg-cyan-500/10' : 'text-slate-300'
                    }`}
                  >
                    <span>{c}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Multilingual Selector */}
          <div className="relative">
            <button
              onClick={() => {
                setLangDropdownOpen(!langDropdownOpen);
                setCurrencyDropdownOpen(false);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-200 transition-colors"
            >
              <span className="text-base">{selectedLangInfo.flag}</span>
              <span className="hidden sm:inline">{selectedLangInfo.nativeName}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {langDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 max-h-80 overflow-y-auto py-2 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl z-50 divide-y divide-slate-800/60 custom-scrollbar">
                <div className="px-3 py-1 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                  Язык / Language
                </div>
                <div className="py-1">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        onLangChange(lang.code);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-800 ${
                        currentLang === lang.code ? 'text-pink-400 font-bold bg-pink-500/10' : 'text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span>{lang.flag}</span>
                        <span>{lang.nativeName}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 uppercase font-mono">{lang.code}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Dark / Light Mode Toggle */}
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-amber-300 transition-colors"
            title="Toggle Theme"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* AUTHENTICATION CONTROL (No unauthenticated role switcher!) */}
          {authUser ? (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <button
                onClick={onOpenProfileModal}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-all text-left group"
                title="Нажмите, чтобы открыть профиль и настройки"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-pink-500 to-violet-600 flex items-center justify-center font-bold text-white text-xs overflow-hidden shrink-0">
                  {authUser.avatar || authUser.avatarUrl ? (
                    <img src={authUser.avatar || authUser.avatarUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    authUser.fullName.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-white leading-tight truncate max-w-[120px] group-hover:text-pink-400 transition-colors">
                    {authUser.fullName}
                  </div>
                  <div className="text-[10px] text-pink-400 font-mono">
                    {roleLabels[authUser.role]}
                  </div>
                </div>
                <User className="w-3.5 h-3.5 text-slate-500 group-hover:text-pink-400 transition-colors ml-1" />
              </button>

              <button
                onClick={onLogout}
                className="p-2 rounded-xl bg-slate-900 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-800 transition-colors"
                title="Выйти из аккаунта"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenAuthModal}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white font-bold text-xs flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5 text-cyan-400" />
                <span>Войти</span>
              </button>

              <button
                onClick={onOpenAuthModal}
                className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-violet-600 hover:from-pink-400 hover:to-violet-500 text-white font-extrabold text-xs shadow-md shadow-pink-500/20 flex items-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Регистрация</span>
              </button>
            </div>
          )}

        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="md:hidden flex items-center gap-2">
          {!authUser && (
            <button
              onClick={onOpenAuthModal}
              className="px-2.5 py-1 rounded-lg bg-pink-500 text-white text-xs font-bold"
            >
              Войти
            </button>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 py-4 space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-slate-800">
            <span className="text-xs text-slate-400">Escrow Balance:</span>
            <span className="text-xs font-mono text-emerald-400 font-bold">${escrowBalance.toLocaleString()} {currentCurrency}</span>
          </div>

          <div className="space-y-1">
            <button
              onClick={() => { setActiveTab('marketplace'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-900"
            >
              {getTranslation(currentLang, 'exploreCampaigns')}
            </button>

            <button
              onClick={() => { setActiveTab('aimatch'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-cyan-300 bg-cyan-950/30 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>{getTranslation(currentLang, 'aiBrandMatch')}</span>
            </button>

            <button
              onClick={() => { setActiveTab('global_map'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-900"
            >
              {getTranslation(currentLang, 'globalMap')}
            </button>
          </div>

          {authUser ? (
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="text-xs font-bold text-white">{authUser.fullName} ({roleLabels[authUser.role]})</div>
              <button
                onClick={() => { onLogout(); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-rose-400 bg-rose-500/10"
              >
                Выйти из аккаунта
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-slate-800 flex gap-2">
              <button
                onClick={() => { onOpenAuthModal(); setMobileMenuOpen(false); }}
                className="flex-1 py-2 rounded-lg bg-slate-900 text-xs font-bold text-white text-center"
              >
                Войти
              </button>
              <button
                onClick={() => { onOpenAuthModal(); setMobileMenuOpen(false); }}
                className="flex-1 py-2 rounded-lg bg-pink-500 text-xs font-bold text-white text-center"
              >
                Регистрация
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
