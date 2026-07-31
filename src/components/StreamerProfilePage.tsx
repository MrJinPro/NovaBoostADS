import React, { useState, useEffect } from 'react';
import { 
  User, 
  Sparkles, 
  Camera, 
  ExternalLink, 
  Save, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  TrendingUp, 
  Tv, 
  Clock, 
  Globe, 
  Languages, 
  Share2, 
  Wallet, 
  CreditCard, 
  Send, 
  Bell, 
  Eye, 
  ShieldCheck, 
  Zap, 
  Copy, 
  Check, 
  Radio, 
  Link as LinkIcon,
  MessageSquare,
  Instagram,
  Youtube,
  Disc as DiscordIcon
} from 'lucide-react';
import { AuthUser, StreamerSocialLinks, StreamerPayoutDetails, StreamerSettings, LanguageCode } from '../types';
import { db, doc, getDoc, setDoc, handleFirestoreError, OperationType } from '../lib/firebase';

interface StreamerProfilePageProps {
  authUser: AuthUser | null;
  onUpdateUser?: (updated: AuthUser) => void;
  currentLang?: LanguageCode;
}

export const StreamerProfilePage: React.FC<StreamerProfilePageProps> = ({
  authUser,
  onUpdateUser,
  currentLang = 'ru'
}) => {
  const [activeSection, setActiveSection] = useState<'info' | 'stats' | 'socials' | 'payouts' | 'settings'>('info');
  
  // Loading & Feedback states
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  // 1. Основная информация
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [tikTokHandle, setTikTokHandle] = useState('');
  const [tikTokUrl, setTikTokUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [description, setDescription] = useState('');

  // 2. Статистика
  const [followers, setFollowers] = useState<number>(0);
  const [avgCcv, setAvgCcv] = useState<number>(0);
  const [peakCcv, setPeakCcv] = useState<number>(0);
  const [avgStreamDuration, setAvgStreamDuration] = useState('3.5 часа');
  const [country, setCountry] = useState('СНГ');
  const [language, setLanguage] = useState('Русский');
  const [contentCategory, setContentCategory] = useState('TikTok LIVE Общение / Разговоры');

  // 3. Социальные сети
  const [socials, setSocials] = useState<StreamerSocialLinks>({
    tiktok: '',
    telegram: '',
    instagram: '',
    youtube: '',
    discord: ''
  });

  // 4. Выплаты (Реквизиты)
  const [payouts, setPayouts] = useState<StreamerPayoutDetails>({
    usdtTrc20: '',
    usdtErc20: '',
    bankTransfer: ''
  });

  // 5. Настройки
  const [settings, setSettings] = useState<StreamerSettings>({
    receiveNotifications: true,
    showProfilePublicly: true,
    allowBrandOffers: true,
    autoAcceptInvites: false // по умолчанию выключено
  });

  // Load existing profile from Firestore or props
  useEffect(() => {
    if (!authUser?.id) return;

    const loadProfile = async () => {
      setLoadingProfile(true);
      try {
        const userDocRef = doc(db, 'users', authUser.id);
        const snap = await getDoc(userDocRef);

        if (snap.exists()) {
          const data = snap.data();
          const handleRaw = (data.tikTokHandle || authUser.tikTokHandle || '').replace(/^@/, '');
          
          setFirstName(data.firstName || data.fullName?.split(' ')[0] || '');
          setLastName(data.lastName || data.fullName?.split(' ')[1] || '');
          setMiddleName(data.middleName || '');
          setTikTokHandle(handleRaw);
          setTikTokUrl(data.tikTokUrl || (handleRaw ? `https://tiktok.com/@${handleRaw}` : ''));
          setLiveUrl(data.liveUrl || (handleRaw ? `https://tiktok.com/@${handleRaw}/live` : ''));
          setAvatarUrl(data.avatarUrl || authUser.avatar || authUser.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${authUser.id}`);
          setDescription(data.bio || data.description || 'TikTok LIVE Автор');

          setFollowers(data.followers || 15000);
          setAvgCcv(data.avgCcv || 350);
          setPeakCcv(data.peakCcv || 1200);
          setAvgStreamDuration(data.avgStreamDuration || '3.5 часа');
          setCountry(data.country || 'СНГ');
          setLanguage(data.language || 'Русский');
          setContentCategory(data.contentCategory || data.nicheCategory || 'TikTok LIVE Общение / Разговоры');

          if (data.socials) {
            setSocials({
              tiktok: data.socials.tiktok || (handleRaw ? `https://tiktok.com/@${handleRaw}` : ''),
              telegram: data.socials.telegram || '',
              instagram: data.socials.instagram || '',
              youtube: data.socials.youtube || '',
              discord: data.socials.discord || ''
            });
          } else if (handleRaw) {
            setSocials(prev => ({ ...prev, tiktok: `https://tiktok.com/@${handleRaw}` }));
          }

          if (data.payouts) {
            setPayouts({
              usdtTrc20: data.payouts.usdtTrc20 || '',
              usdtErc20: data.payouts.usdtErc20 || '',
              bankTransfer: data.payouts.bankTransfer || ''
            });
          }

          if (data.streamerSettings) {
            setSettings({
              receiveNotifications: data.streamerSettings.receiveNotifications ?? true,
              showProfilePublicly: data.streamerSettings.showProfilePublicly ?? true,
              allowBrandOffers: data.streamerSettings.allowBrandOffers ?? true,
              autoAcceptInvites: data.streamerSettings.autoAcceptInvites ?? false
            });
          }
        } else {
          // Default fallbacks from Auth User
          const rawH = (authUser.tikTokHandle || '').replace(/^@/, '');
          setFirstName(authUser.fullName?.split(' ')[0] || '');
          setLastName(authUser.fullName?.split(' ')[1] || '');
          setTikTokHandle(rawH);
          if (rawH) {
            setTikTokUrl(`https://tiktok.com/@${rawH}`);
            setLiveUrl(`https://tiktok.com/@${rawH}/live`);
            setSocials(prev => ({ ...prev, tiktok: `https://tiktok.com/@${rawH}` }));
          }
          setAvatarUrl(authUser.avatar || authUser.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${authUser.id}`);
        }
      } catch (err) {
        console.warn("Profile load error:", err);
      } finally {
        setLoadingProfile(false);
      }
    };

    loadProfile();
  }, [authUser]);

  // Handle TikTok Username auto-generation of URLs
  const handleHandleChange = (val: string) => {
    const raw = val.trim().replace(/^@/, '');
    setTikTokHandle(raw);
    if (raw) {
      const generatedTTUrl = `https://tiktok.com/@${raw}`;
      const generatedLiveUrl = `https://tiktok.com/@${raw}/live`;
      setTikTokUrl(generatedTTUrl);
      setLiveUrl(generatedLiveUrl);
      setSocials(prev => ({ ...prev, tiktok: generatedTTUrl }));
    }
  };

  // Copy helper
  const handleCopyText = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedLink(label);
    setTimeout(() => setCopiedLink(null), 2000);
  };

  // Save changes to Firestore
  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!authUser?.id) return;

    setSaving(true);
    setErrorMessage(null);
    setSaveSuccess(false);

    const cleanH = tikTokHandle.trim().replace(/^@/, '').toLowerCase();
    const computedFullName = `${lastName} ${firstName} ${middleName}`.trim() || authUser.fullName;

    const payload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      middleName: middleName.trim(),
      fullName: computedFullName,
      tikTokHandle: cleanH ? `@${cleanH}` : '',
      tikTokHandleLower: cleanH,
      tikTokUrl: tikTokUrl.trim() || (cleanH ? `https://tiktok.com/@${cleanH}` : ''),
      liveUrl: liveUrl.trim() || (cleanH ? `https://tiktok.com/@${cleanH}/live` : ''),
      avatarUrl: avatarUrl.trim(),
      bio: description.trim(),
      description: description.trim(),

      followers: Number(followers) || 0,
      avgCcv: Number(avgCcv) || 0,
      peakCcv: Number(peakCcv) || 0,
      avgStreamDuration: avgStreamDuration.trim(),
      country: country.trim(),
      language: language.trim(),
      contentCategory: contentCategory.trim(),

      socials: {
        tiktok: socials.tiktok?.trim() || '',
        telegram: socials.telegram?.trim() || '',
        instagram: socials.instagram?.trim() || '',
        youtube: socials.youtube?.trim() || '',
        discord: socials.discord?.trim() || ''
      },

      payouts: {
        usdtTrc20: payouts.usdtTrc20?.trim() || '',
        usdtErc20: payouts.usdtErc20?.trim() || '',
        bankTransfer: payouts.bankTransfer?.trim() || ''
      },

      streamerSettings: {
        receiveNotifications: settings.receiveNotifications,
        showProfilePublicly: settings.showProfilePublicly,
        allowBrandOffers: settings.allowBrandOffers,
        autoAcceptInvites: settings.autoAcceptInvites
      },

      updatedAt: new Date().toISOString()
    };

    try {
      const userRef = doc(db, 'users', authUser.id);
      await setDoc(userRef, payload, { merge: true });

      if (onUpdateUser) {
        onUpdateUser({
          ...authUser,
          fullName: computedFullName,
          tikTokHandle: cleanH ? `@${cleanH}` : '',
          avatar: avatarUrl,
          avatarUrl: avatarUrl,
          bio: description
        });
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error("Save profile error:", err);
      handleFirestoreError(err, OperationType.WRITE, `users/${authUser.id}`);
      setErrorMessage(err.message || "Ошибка сохранения данных в Firestore.");
    } finally {
      setSaving(false);
    }
  };

  const categoryOptions = [
    'TikTok LIVE Общение / Разговоры',
    'Интервью & Подкасты',
    'Игровые Стримы (Gaming)',
    'TikTok Стрим-Баттлы (Battles)',
    'Шоу & Развлечения',
    'Аниме & Киберспорт',
    'Бьюти & Лайфстайл',
    'Образование & Эксперты',
    'Музыка & Творчество',
    'TikTok Shop & Обзоры Товаров'
  ];

  return (
    <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 animate-fade-in">
      
      {/* Profile Banner & Header */}
      <div className="relative rounded-3xl bg-slate-900 border border-slate-800 p-6 md:p-8 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-pink-500/10 via-purple-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
          
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            {/* Avatar container with hover upload effect */}
            <div className="relative group">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-tr from-pink-500 to-violet-600 p-1 shadow-xl shadow-pink-500/20">
                <img 
                  src={avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${authUser?.id || 'streamer'}`} 
                  alt={firstName || 'TikTok Автор'} 
                  className="w-full h-full object-cover rounded-[14px] bg-slate-950"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const seed = Math.random().toString(36).substring(7);
                  setAvatarUrl(`https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`);
                }}
                className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex flex-col items-center justify-center text-white text-[10px] font-bold gap-1"
                title="Сгенерировать новый аватар"
              >
                <Camera className="w-5 h-5 text-pink-400" />
                <span>Обновить</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {lastName || firstName ? `${firstName} ${lastName}`.trim() : authUser?.fullName || 'TikTok Автор'}
                </h1>
                {middleName && <span className="text-sm font-semibold text-slate-400">({middleName})</span>}
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-pink-500/20 text-pink-400 border border-pink-500/30 flex items-center gap-1">
                  <Radio className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                  TikTok LIVE Creator
                </span>
              </div>

              {tikTokHandle && (
                <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-mono">
                  <span className="text-pink-400 font-bold">@{tikTokHandle}</span>
                  {tikTokUrl && (
                    <a 
                      href={tikTokUrl} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="text-cyan-400 hover:text-cyan-300 underline flex items-center gap-1"
                    >
                      <span>TikTok Профиль</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {liveUrl && (
                    <a 
                      href={liveUrl} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="text-rose-400 hover:text-rose-300 underline flex items-center gap-1 ml-2"
                    >
                      <Radio className="w-3 h-3" />
                      <span>Прямой Эфир</span>
                    </a>
                  )}
                </div>
              )}

              <p className="text-xs text-slate-400 max-w-xl line-clamp-2">
                {description || 'Официальный verified профиль TikTok стримера в платформе NovaBoost.'}
              </p>
            </div>
          </div>

          {/* Quick Header Stats / Save button */}
          <div className="flex flex-col items-center sm:items-end gap-3 shrink-0 w-full sm:w-auto">
            <button
              onClick={() => handleSaveProfile()}
              disabled={saving}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-violet-600 hover:from-pink-400 hover:to-violet-500 text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-pink-500/25 flex items-center justify-center gap-2 transition-all"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Сохранить Изменения</span>
            </button>

            {saveSuccess && (
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 animate-fade-in">
                <CheckCircle className="w-3.5 h-3.5" />
                Сохранено в Firestore!
              </span>
            )}

            {errorMessage && (
              <span className="text-xs font-bold text-rose-400 flex items-center gap-1 animate-fade-in">
                <AlertCircle className="w-3.5 h-3.5" />
                Ошибка при сохранении
              </span>
            )}
          </div>

        </div>
      </div>

      {/* Navigation Sections Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800">
        <button
          onClick={() => setActiveSection('info')}
          className={`px-5 py-3 rounded-2xl text-xs font-extrabold flex items-center gap-2 transition-all whitespace-nowrap ${
            activeSection === 'info'
              ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/20'
              : 'bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <User className="w-4 h-4" />
          <span>1. Основная Информация</span>
        </button>

        <button
          onClick={() => setActiveSection('stats')}
          className={`px-5 py-3 rounded-2xl text-xs font-extrabold flex items-center gap-2 transition-all whitespace-nowrap ${
            activeSection === 'stats'
              ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/20'
              : 'bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>2. Статистика TikTok LIVE</span>
        </button>

        <button
          onClick={() => setActiveSection('socials')}
          className={`px-5 py-3 rounded-2xl text-xs font-extrabold flex items-center gap-2 transition-all whitespace-nowrap ${
            activeSection === 'socials'
              ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/20'
              : 'bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Share2 className="w-4 h-4" />
          <span>3. Социальные Сети</span>
        </button>

        <button
          onClick={() => setActiveSection('payouts')}
          className={`px-5 py-3 rounded-2xl text-xs font-extrabold flex items-center gap-2 transition-all whitespace-nowrap ${
            activeSection === 'payouts'
              ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/20'
              : 'bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Wallet className="w-4 h-4" />
          <span>4. Выплаты и Реквизиты</span>
        </button>

        <button
          onClick={() => setActiveSection('settings')}
          className={`px-5 py-3 rounded-2xl text-xs font-extrabold flex items-center gap-2 transition-all whitespace-nowrap ${
            activeSection === 'settings'
              ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/20'
              : 'bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>5. Настройки Профиля</span>
        </button>
      </div>

      {/* SECTION CONTENT DISPLAY */}
      <form onSubmit={handleSaveProfile} className="space-y-8">

        {/* SECTION 1: ОСНОВНАЯ ИНФОРМАЦИЯ */}
        {activeSection === 'info' && (
          <div className="p-6 md:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 animate-fade-in">
            <div className="border-b border-slate-800 pb-4">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <User className="w-5 h-5 text-pink-500" />
                <span>Раздел 1: Основные Персональные Данные</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Персональные данные стримера, ссылки на TikTok страницу и публичное био.
              </p>
            </div>

            {/* Name Fields Grid: First, Last, Middle */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Имя *</label>
                <input 
                  type="text"
                  required
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  placeholder="Иван"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-pink-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Фамилия *</label>
                <input 
                  type="text"
                  required
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  placeholder="Иванов"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-pink-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Отчество</label>
                <input 
                  type="text"
                  value={middleName}
                  onChange={e => setMiddleName(e.target.value)}
                  placeholder="Сергеевич"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-pink-500"
                />
              </div>
            </div>

            {/* TikTok Username & Auto-generated URLs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">TikTok Username (@username) *</label>
                <input 
                  type="text"
                  required
                  value={tikTokHandle}
                  onChange={e => handleHandleChange(e.target.value)}
                  placeholder="vortex_live"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm font-mono text-pink-400 font-bold focus:outline-none focus:border-pink-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">TikTok URL</label>
                <div className="relative">
                  <input 
                    type="url"
                    value={tikTokUrl}
                    onChange={e => setTikTokUrl(e.target.value)}
                    placeholder="https://tiktok.com/@vortex_live"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono text-cyan-400 focus:outline-none focus:border-pink-500 pr-10"
                  />
                  {tikTokUrl && (
                    <a href={tikTokUrl} target="_blank" rel="noreferrer" className="absolute right-3 top-3.5 text-slate-400 hover:text-white">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">TikTok LIVE URL</label>
                <div className="relative">
                  <input 
                    type="url"
                    value={liveUrl}
                    onChange={e => setLiveUrl(e.target.value)}
                    placeholder="https://tiktok.com/@vortex_live/live"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono text-rose-400 focus:outline-none focus:border-pink-500 pr-10"
                  />
                  {liveUrl && (
                    <a href={liveUrl} target="_blank" rel="noreferrer" className="absolute right-3 top-3.5 text-slate-400 hover:text-white">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Profile Photo / Avatar URL */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Ссылка на Фото Профиля / Аватар</label>
              <div className="flex gap-2">
                <input 
                  type="url"
                  value={avatarUrl}
                  onChange={e => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono text-slate-300 focus:outline-none focus:border-pink-500"
                />
                <button
                  type="button"
                  onClick={() => setAvatarUrl(`https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`)}
                  className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white rounded-xl border border-slate-700 transition-colors"
                >
                  Сгенерировать
                </button>
              </div>
            </div>

            {/* Bio / Description */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Описание Профиля (Bio)</label>
              <textarea 
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Расскажите о формате ваших эфиров, аудитории и темах общения..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-white focus:outline-none focus:border-pink-500"
              />
            </div>
          </div>
        )}

        {/* SECTION 2: СТАРАСТИКА */}
        {activeSection === 'stats' && (
          <div className="p-6 md:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 animate-fade-in">
            <div className="border-b border-slate-800 pb-4">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-pink-500" />
                <span>Раздел 2: Метрики и Статистика TikTok LIVE</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Официальные показатели онлайна, подписчиков и географии стримов.
              </p>
            </div>

            {/* Numerical Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                  Подписчики TikTok
                </label>
                <input 
                  type="number"
                  value={followers}
                  onChange={e => setFollowers(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-lg font-black font-mono text-pink-400 focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                  Средний CCV (Онлайн)
                </label>
                <input 
                  type="number"
                  value={avgCcv}
                  onChange={e => setAvgCcv(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-lg font-black font-mono text-cyan-400 focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                  Максимальный CCV (Пик)
                </label>
                <input 
                  type="number"
                  value={peakCcv}
                  onChange={e => setPeakCcv(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-lg font-black font-mono text-amber-400 focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                  Ср. Длительность Эфира
                </label>
                <input 
                  type="text"
                  value={avgStreamDuration}
                  onChange={e => setAvgStreamDuration(e.target.value)}
                  placeholder="3.5 часа"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm font-bold text-emerald-400 focus:outline-none focus:border-pink-500"
                />
              </div>
            </div>

            {/* Geo & Category Specs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Страна Проживания / Стримов *</label>
                <input 
                  type="text"
                  value={country}
                  onChange={e => setCountry(e.target.value)}
                  placeholder="СНГ / Казахстан / Узбекистан"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Основной Язык Эфиров *</label>
                <input 
                  type="text"
                  value={language}
                  onChange={e => setLanguage(e.target.value)}
                  placeholder="Русский / Казахский / Английский"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Категория Контента *</label>
                <select
                  value={contentCategory}
                  onChange={e => setContentCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
                >
                  {categoryOptions.map((cat, i) => (
                    <option key={i} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 3: СОЦИАЛЬНЫЕ СЕТИ */}
        {activeSection === 'socials' && (
          <div className="p-6 md:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 animate-fade-in">
            <div className="border-b border-slate-800 pb-4">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Share2 className="w-5 h-5 text-pink-500" />
                <span>Раздел 3: Социальные Сети Стримера</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Укажите контакты социальных сетей для прямой связи с рекламодателями и менеджерами.
              </p>
            </div>

            <div className="space-y-4 max-w-2xl">
              
              {/* TikTok */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center gap-2">
                  <Radio className="w-4 h-4 text-pink-500" />
                  <span>TikTok Профиль</span>
                </label>
                <input 
                  type="url"
                  value={socials.tiktok || ''}
                  onChange={e => setSocials({ ...socials, tiktok: e.target.value })}
                  placeholder="https://tiktok.com/@vortex_live"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-mono text-pink-400 focus:outline-none focus:border-pink-500"
                />
              </div>

              {/* Telegram */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center gap-2">
                  <Send className="w-4 h-4 text-sky-400" />
                  <span>Telegram Канал / Личка</span>
                </label>
                <input 
                  type="url"
                  value={socials.telegram || ''}
                  onChange={e => setSocials({ ...socials, telegram: e.target.value })}
                  placeholder="https://t.me/vortex_live"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-mono text-sky-400 focus:outline-none focus:border-pink-500"
                />
              </div>

              {/* Instagram */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center gap-2">
                  <Instagram className="w-4 h-4 text-purple-400" />
                  <span>Instagram</span>
                </label>
                <input 
                  type="url"
                  value={socials.instagram || ''}
                  onChange={e => setSocials({ ...socials, instagram: e.target.value })}
                  placeholder="https://instagram.com/vortex_live"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-mono text-purple-400 focus:outline-none focus:border-pink-500"
                />
              </div>

              {/* YouTube */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center gap-2">
                  <Youtube className="w-4 h-4 text-red-500" />
                  <span>YouTube Канал</span>
                </label>
                <input 
                  type="url"
                  value={socials.youtube || ''}
                  onChange={e => setSocials({ ...socials, youtube: e.target.value })}
                  placeholder="https://youtube.com/@vortex_live"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-mono text-red-400 focus:outline-none focus:border-pink-500"
                />
              </div>

              {/* Discord */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center gap-2">
                  <DiscordIcon className="w-4 h-4 text-indigo-400" />
                  <span>Discord Сервер / Username</span>
                </label>
                <input 
                  type="text"
                  value={socials.discord || ''}
                  onChange={e => setSocials({ ...socials, discord: e.target.value })}
                  placeholder="https://discord.gg/vortex или vortex#1234"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-mono text-indigo-400 focus:outline-none focus:border-pink-500"
                />
              </div>

            </div>
          </div>
        )}

        {/* SECTION 4: ВЫПЛАТЫ И РЕКВИЗИТЫ */}
        {activeSection === 'payouts' && (
          <div className="p-6 md:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 animate-fade-in">
            <div className="border-b border-slate-800 pb-4">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Wallet className="w-5 h-5 text-emerald-400" />
                <span>Раздел 4: Реквизиты для Выплат и Эскроу-Переводов</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Укажите ваши финансовые адреса. Доступно редактирование и моментальное сохранение реквизитов.
              </p>
            </div>

            <div className="space-y-5 max-w-3xl">
              
              {/* USDT TRC20 */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-emerald-400 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 font-mono text-[10px]">USDT</span>
                    <span>USDT TRC20 (TRON Network)</span>
                  </label>
                  {payouts.usdtTrc20 && (
                    <button 
                      type="button"
                      onClick={() => handleCopyText(payouts.usdtTrc20 || '', 'trc20')}
                      className="text-[10px] font-mono text-slate-400 hover:text-white flex items-center gap-1"
                    >
                      {copiedLink === 'trc20' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedLink === 'trc20' ? 'Скопировано' : 'Копировать'}</span>
                    </button>
                  )}
                </div>
                <input 
                  type="text"
                  value={payouts.usdtTrc20 || ''}
                  onChange={e => setPayouts({ ...payouts, usdtTrc20: e.target.value })}
                  placeholder="T..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* USDT ERC20 */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-cyan-400 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-cyan-500/20 font-mono text-[10px]">USDT</span>
                    <span>USDT ERC20 / BEP20 (Ethereum Network)</span>
                  </label>
                  {payouts.usdtErc20 && (
                    <button 
                      type="button"
                      onClick={() => handleCopyText(payouts.usdtErc20 || '', 'erc20')}
                      className="text-[10px] font-mono text-slate-400 hover:text-white flex items-center gap-1"
                    >
                      {copiedLink === 'erc20' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedLink === 'erc20' ? 'Скопировано' : 'Копировать'}</span>
                    </button>
                  )}
                </div>
                <input 
                  type="text"
                  value={payouts.usdtErc20 || ''}
                  onChange={e => setPayouts({ ...payouts, usdtErc20: e.target.value })}
                  placeholder="0x..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Банковский перевод */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <label className="block text-xs font-bold text-amber-400 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-amber-400" />
                  <span>Банковский Перевод (Номер Карты / IBAN / ФИО Получателя)</span>
                </label>
                <textarea 
                  rows={2}
                  value={payouts.bankTransfer || ''}
                  onChange={e => setPayouts({ ...payouts, bankTransfer: e.target.value })}
                  placeholder="Карта: 4400 0000 0000 0000 (Visa/Mastercard) или IBAN KZ..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs font-mono text-amber-300 focus:outline-none focus:border-amber-500"
                />
              </div>

            </div>
          </div>
        )}

        {/* SECTION 5: НАСТРОЙКИ */}
        {activeSection === 'settings' && (
          <div className="p-6 md:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 animate-fade-in">
            <div className="border-b border-slate-800 pb-4">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Bell className="w-5 h-5 text-pink-500" />
                <span>Раздел 5: Настройки Профиля и Приглашений</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Управление уведомлениями, видимостью и автоматическим принятием контрактов.
              </p>
            </div>

            <div className="space-y-4 max-w-2xl">
              
              {/* 1. Получать уведомления */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-white">Получать уведомления</div>
                  <div className="text-xs text-slate-400">
                    Уведомлять в системе о новых контрактах и проверках эфиров
                  </div>
                </div>
                <input 
                  type="checkbox"
                  checked={settings.receiveNotifications}
                  onChange={e => setSettings({ ...settings, receiveNotifications: e.target.checked })}
                  className="w-5 h-5 accent-pink-500 rounded cursor-pointer"
                />
              </div>

              {/* 2. Показывать профиль публично */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-white">Показывать профиль публично</div>
                  <div className="text-xs text-slate-400">
                    Отображать карту стримера в каталоге для рекламодателей
                  </div>
                </div>
                <input 
                  type="checkbox"
                  checked={settings.showProfilePublicly}
                  onChange={e => setSettings({ ...settings, showProfilePublicly: e.target.checked })}
                  className="w-5 h-5 accent-pink-500 rounded cursor-pointer"
                />
              </div>

              {/* 3. Разрешить предложения брендов */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-white">Разрешить предложения брендов</div>
                  <div className="text-xs text-slate-400">
                    Разрешить брендам отправлять вам прямой оффер в эскроу
                  </div>
                </div>
                <input 
                  type="checkbox"
                  checked={settings.allowBrandOffers}
                  onChange={e => setSettings({ ...settings, allowBrandOffers: e.target.checked })}
                  className="w-5 h-5 accent-pink-500 rounded cursor-pointer"
                />
              </div>

              {/* 4. Автоматически принимать приглашения (выкл. по умолчанию) */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <span>Автоматически принимать приглашения</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                      выкл. по умолчанию
                    </span>
                  </div>
                  <div className="text-xs text-slate-400">
                    Автоматически подписывать входящие контракты с фиксированным бюджетом
                  </div>
                </div>
                <input 
                  type="checkbox"
                  checked={settings.autoAcceptInvites}
                  onChange={e => setSettings({ ...settings, autoAcceptInvites: e.target.checked })}
                  className="w-5 h-5 accent-pink-500 rounded cursor-pointer"
                />
              </div>

            </div>
          </div>
        )}

        {/* Global Bottom Save Action */}
        <div className="pt-4 flex items-center justify-end gap-4">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-pink-500 to-violet-600 hover:from-pink-400 hover:to-violet-500 text-white font-black text-sm shadow-2xl shadow-pink-500/30 flex items-center gap-2 transition-all"
          >
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            <span>Сохранить Все Разделы</span>
          </button>
        </div>

      </form>
    </div>
  );
};
