import React, { useState } from 'react';
import { AuthUser, LanguageCode, CurrencyCode, UserRole, AccountStatus } from '../types';
import { 
  User, 
  Mail, 
  ShieldCheck, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Globe, 
  DollarSign, 
  X, 
  Sparkles, 
  Save, 
  Copy, 
  Check, 
  Loader2, 
  ExternalLink,
  Building2,
  Calendar
} from 'lucide-react';
import { db, doc, updateDoc, handleFirestoreError, OperationType } from '../lib/firebase';
import { LANGUAGES } from '../i18n/translations';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  authUser: AuthUser | null;
  onUpdateUser: (updatedUser: AuthUser) => void;
  currentLang: LanguageCode;
  onLangChange: (lang: LanguageCode) => void;
  currentCurrency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  authUser,
  onUpdateUser,
  currentLang,
  onLangChange,
  currentCurrency,
  onCurrencyChange
}) => {
  if (!isOpen || !authUser) return null;

  const [fullName, setFullName] = useState(authUser.fullName || '');
  const [tikTokHandle, setTikTokHandle] = useState(authUser.tikTokHandle || '');
  const [companyName, setCompanyName] = useState(authUser.companyName || '');
  const [bio, setBio] = useState(authUser.bio || '');
  const [country, setCountry] = useState(authUser.country || 'СНГ');
  const [timezone, setTimezone] = useState(authUser.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC+3');
  const [selectedLang, setSelectedLang] = useState<LanguageCode>(authUser.language || currentLang || 'ru');
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>(authUser.currency || currentCurrency || 'USD');
  const [avatarUrl, setAvatarUrl] = useState(
    authUser.avatarUrl || authUser.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${authUser.id}`
  );

  const [copiedUid, setCopiedUid] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const cleanHandle = tikTokHandle.replace(/^@/, '').toLowerCase();

  const roleLabels: Record<UserRole, string> = {
    advertiser: 'Рекламодатель (Brand)',
    streamer: 'TikTok Стример / Автор',
    agency: 'TikTok MCN Агентство',
    admin: 'Администратор Платформы',
    moderator: 'Модератор Контента'
  };

  const statusLabels: Record<AccountStatus, { label: string; color: string }> = {
    active: { label: 'Активен', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' },
    pending: { label: 'В ожидании проверки', color: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
    suspended: { label: 'Приостановлен', color: 'bg-rose-500/10 text-rose-400 border-rose-500/30' }
  };

  const accountStatus: AccountStatus = authUser.status || 'active';
  const emailVerified = authUser.emailVerified ?? true;

  const currencies: CurrencyCode[] = ['USD', 'EUR', 'GBP', 'JPY', 'USDT', 'KZT', 'UAH', 'RUB'];

  const handleCopyUid = () => {
    navigator.clipboard.writeText(authUser.id);
    setCopiedUid(true);
    setTimeout(() => setCopiedUid(false), 2000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage(null);
    setSaveSuccess(false);

    try {
      const userRef = doc(db, 'users', authUser.id);
      const updatedData = {
        fullName: fullName.trim(),
        tikTokHandle: cleanHandle ? `@${cleanHandle}` : '',
        tikTokHandleLower: cleanHandle,
        companyName: companyName.trim(),
        bio: bio.trim(),
        country: country.trim(),
        timezone: timezone.trim(),
        language: selectedLang,
        currency: selectedCurrency,
        avatarUrl: avatarUrl
      };

      try {
        await updateDoc(userRef, updatedData);
      } catch (fErr) {
        handleFirestoreError(fErr, OperationType.UPDATE, `users/${authUser.id}`);
      }

      const updatedAuthUser: AuthUser = {
        ...authUser,
        fullName: fullName.trim(),
        tikTokHandle: cleanHandle ? `@${cleanHandle}` : '',
        companyName: companyName.trim(),
        bio: bio.trim(),
        country: country.trim(),
        timezone: timezone.trim(),
        language: selectedLang,
        currency: selectedCurrency,
        avatar: avatarUrl,
        avatarUrl: avatarUrl
      };

      onUpdateUser(updatedAuthUser);
      onLangChange(selectedLang);
      onCurrencyChange(selectedCurrency);

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err: any) {
      console.error("Save profile error:", err);
      setErrorMessage(err.message || "Не удалось сохранить профиль.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl text-slate-100 my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/50 hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-violet-600 p-0.5 shadow-lg shadow-pink-500/20">
            <img 
              src={avatarUrl} 
              alt={fullName}
              className="w-full h-full rounded-[14px] object-cover bg-slate-950" 
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-white">{fullName}</h2>
              <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${statusLabels[accountStatus].color}`}>
                {statusLabels[accountStatus].label}
              </span>
            </div>
            <div className="text-xs text-pink-400 font-mono flex items-center gap-2 mt-0.5">
              <span>{roleLabels[authUser.role]}</span>
              <span>•</span>
              <span className="text-slate-400">{authUser.email}</span>
            </div>
          </div>
        </div>

        {/* System Meta Specs Card */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-950 border border-slate-800/80 mb-6 text-xs font-mono">
          <div>
            <span className="text-slate-500 block text-[10px] uppercase">UID Пользователя:</span>
            <button 
              onClick={handleCopyUid} 
              className="flex items-center gap-1 text-slate-300 hover:text-cyan-400 mt-0.5 truncate max-w-full"
              title="Нажмите, чтобы скопировать UID"
            >
              <span className="truncate">{authUser.id}</span>
              {copiedUid ? <Check className="w-3 h-3 text-emerald-400 shrink-0" /> : <Copy className="w-3 h-3 text-slate-500 shrink-0" />}
            </button>
          </div>

          <div>
            <span className="text-slate-500 block text-[10px] uppercase">Email Статус:</span>
            <div className="mt-0.5 flex items-center gap-1 font-bold">
              {emailVerified ? (
                <span className="text-emerald-400 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Подтвержден
                </span>
              ) : (
                <span className="text-amber-400 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  Ожидает
                </span>
              )}
            </div>
          </div>

          <div>
            <span className="text-slate-500 block text-[10px] uppercase">Дата Регистрации:</span>
            <span className="text-slate-300 mt-0.5 block truncate">
              {authUser.createdAt ? new Date(authUser.createdAt).toLocaleDateString() : 'Сегодня'}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block text-[10px] uppercase">Последний Вход:</span>
            <span className="text-slate-300 mt-0.5 block truncate">
              {authUser.lastLoginAt ? new Date(authUser.lastLoginAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Сейчас'}
            </span>
          </div>
        </div>

        {/* Form Inputs */}
        <form onSubmit={handleSaveProfile} className="space-y-4">
          
          {/* Notifications */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
              {errorMessage}
            </div>
          )}

          {saveSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              <span>Профиль успешно обновлен и сохранен в Firestore!</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">ФИО / Отображаемое Имя *</label>
              <input 
                type="text"
                required
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                {authUser.role === 'advertiser' ? 'Название Компании / Брэнда' : 'TikTok Username (@username)'}
              </label>
              {authUser.role === 'advertiser' ? (
                <input 
                  type="text"
                  value={companyName}
                  onChange={e => setCompanyName(e.target.value)}
                  placeholder="NovaBoost Club"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              ) : (
                <div className="relative">
                  <input 
                    type="text"
                    value={tikTokHandle}
                    onChange={e => setTikTokHandle(e.target.value)}
                    placeholder="@vortex_tiktok"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm font-mono text-pink-400 focus:outline-none focus:border-pink-500"
                  />
                  {cleanHandle && (
                    <a 
                      href={`https://tiktok.com/@${cleanHandle}`}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute right-3 top-2.5 text-cyan-400 hover:text-cyan-300 text-xs flex items-center gap-1 font-mono"
                    >
                      <span>Открыть</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Avatar URL & Generator */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Ссылка на Аватар / Иконку Профиля</label>
            <div className="flex gap-2">
              <input 
                type="url"
                value={avatarUrl}
                onChange={e => setAvatarUrl(e.target.value)}
                placeholder="https://..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-300 focus:outline-none focus:border-pink-500"
              />
              <button
                type="button"
                onClick={() => setAvatarUrl(`https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`)}
                className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 rounded-xl border border-slate-700 transition-colors shrink-0"
              >
                Генерировать
              </button>
            </div>
          </div>

          {/* Localization & Preferences Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Язык</label>
              <select
                value={selectedLang}
                onChange={e => setSelectedLang(e.target.value as LanguageCode)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
              >
                {LANGUAGES.map(l => (
                  <option key={l.code} value={l.code}>{l.flag} {l.nativeName}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Валюта</label>
              <select
                value={selectedCurrency}
                onChange={e => setSelectedCurrency(e.target.value as CurrencyCode)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500 font-mono"
              >
                {currencies.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Страна</label>
              <input 
                type="text"
                value={country}
                onChange={e => setCountry(e.target.value)}
                placeholder="СНГ / Казахстан / РФ"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Часовой Пояс</label>
              <input 
                type="text"
                value={timezone}
                onChange={e => setTimezone(e.target.value)}
                placeholder="UTC+3"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500 font-mono"
              />
            </div>
          </div>

          {/* Bio / Description */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Описание Профиля / Био</label>
            <textarea
              rows={2}
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="Расскажите о вашем контенте или бренде..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-500"
            />
          </div>

          {/* Save Button */}
          <div className="pt-3">
            <button
              type="submit"
              disabled={saving}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-pink-500 to-violet-600 hover:from-pink-400 hover:to-violet-500 text-white font-extrabold text-sm shadow-xl flex items-center justify-center gap-2 transition-all"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Сохранить Изменения Профиля</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
