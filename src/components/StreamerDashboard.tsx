import React, { useState } from 'react';
import { 
  DollarSign, 
  Send, 
  CheckCircle2, 
  Clock, 
  ExternalLink, 
  Tv, 
  FileCheck, 
  ShieldCheck, 
  Wallet,
  Radio,
  Sparkles,
  User,
  Settings
} from 'lucide-react';
import { StreamerProfile, CampaignApplication, Contract, LanguageCode, CurrencyCode } from '../types';
import { getTranslation } from '../i18n/translations';

interface StreamerDashboardProps {
  streamer: StreamerProfile;
  applications: CampaignApplication[];
  contracts: Contract[];
  currentLang: LanguageCode;
  currentCurrency: CurrencyCode;
  onSubmitVodProof: (applicationId: string, proofUrl: string, notes: string) => void;
  onRequestPayout: (amount: number) => void;
  onOpenFullProfile?: () => void;
}

export const StreamerDashboard: React.FC<StreamerDashboardProps> = ({
  streamer,
  applications,
  contracts,
  currentLang,
  currentCurrency,
  onSubmitVodProof,
  onRequestPayout,
  onOpenFullProfile
}) => {
  const [selectedAppId, setSelectedAppId] = useState<string>('');
  const [vodUrl, setVodUrl] = useState('');
  const [vodNotes, setVodNotes] = useState('');
  const [payoutSuccessMsg, setPayoutSuccessMsg] = useState(false);

  const handleSubmitProof = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppId || !vodUrl) return;
    onSubmitVodProof(selectedAppId, vodUrl, vodNotes);
    setVodUrl('');
    setVodNotes('');
    setSelectedAppId('');
  };

  const handlePayout = () => {
    onRequestPayout(streamer.totalEarned);
    setPayoutSuccessMsg(true);
    setTimeout(() => setPayoutSuccessMsg(false), 4000);
  };

  const cleanHandle = (streamer.handle || '').replace(/^@/, '');
  const profileUrl = cleanHandle ? `https://tiktok.com/@${cleanHandle}` : '#';
  const liveStreamUrl = cleanHandle ? `https://tiktok.com/@${cleanHandle}/live` : '#';
  const isLive = streamer.isLive || false;

  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      
      {/* Streamer Profile & Payout Vault Stats */}
      <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-md shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <img
            src={streamer.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanHandle || 'streamer'}`}
            alt={streamer.name}
            className="w-20 h-20 rounded-2xl object-cover ring-4 ring-pink-500/30"
          />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-extrabold text-white">{streamer.name || 'TikTok Автор'}</h2>
              {cleanHandle && (
                <a
                  href={profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs px-2.5 py-1 rounded-full bg-pink-500/10 text-pink-400 hover:text-pink-300 font-mono border border-pink-500/30 flex items-center gap-1"
                >
                  @{cleanHandle}
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}

              {/* Real-time Stream Status Badge */}
              <div
                className={`px-3 py-1 rounded-full text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                  isLive
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-rose-500' : 'bg-slate-500'}`} />
                <span>{isLive ? '🔴 В ЭФИРЕ (Euler Stream)' : '⚫ ОФЛАЙН'}</span>
              </div>
            </div>

            <div className="text-xs text-slate-400 font-mono mt-1 flex flex-wrap items-center gap-3">
              <span>{streamer.country || 'Казахстан / СНГ'} • CCV: {streamer.avgViewers || 0} • {getTranslation(currentLang, 'dealsCompleted')}: {streamer.completedDeals || 0}</span>
              {isLive && cleanHandle && (
                <a href={liveStreamUrl} target="_blank" rel="noreferrer" className="text-pink-400 font-bold underline flex items-center gap-1">
                  <span>Смотреть LIVE эфир</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            {onOpenFullProfile && (
              <div className="mt-3">
                <button
                  onClick={onOpenFullProfile}
                  className="px-3.5 py-1.5 rounded-xl bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 border border-pink-500/40 text-xs font-bold flex items-center gap-1.5 transition-all"
                >
                  <User className="w-3.5 h-3.5 text-pink-400" />
                  <span>Редактировать профиль и реквизиты (ТЗ №2)</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Payout Vault Box */}
        <div className="p-5 rounded-2xl bg-slate-950/80 border border-emerald-500/30 font-mono text-right flex flex-col items-end gap-2">
          <div>
            <div className="text-[10px] text-slate-500 uppercase">{getTranslation(currentLang, 'availablePayoutVault')}</div>
            <div className="text-2xl font-black text-emerald-400">${(streamer.totalEarned || 0).toLocaleString()} {currentCurrency}</div>
          </div>

          <button
            onClick={handlePayout}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
          >
            <Wallet className="w-4 h-4" />
            <span>{getTranslation(currentLang, 'instantPayoutRequest')}</span>
          </button>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5 text-right">
            * При выводе комиссия платформы составляет 40%
          </div>
        </div>
      </div>

      {payoutSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span>{getTranslation(currentLang, 'payoutProcessedSuccess')} (USDT / Wise)</span>
        </div>
      )}

      {/* Contracts & Proof Submissions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Active Applications & VOD Submission Form */}
        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Tv className="w-5 h-5 text-cyan-400" />
            <span>{getTranslation(currentLang, 'submitCompletedBroadcast')}</span>
          </h3>

          {applications.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 font-mono">
              У вас пока нет активных заявок. Выберите подходящую кампанию в разделе "Кампании" и подайте заявку!
            </div>
          ) : (
            <form onSubmit={handleSubmitProof} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Выберите Кампанию</label>
                <select
                  value={selectedAppId}
                  onChange={(e) => setSelectedAppId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none"
                >
                  <option value="">-- Выберите активный контракт --</option>
                  {applications.map(app => (
                    <option key={app.id} value={app.id}>
                      Кампания #{app.campaignId} - ${app.proposedPrice} ({app.status})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">{getTranslation(currentLang, 'submitVodProof')}</label>
                <input
                  type="url"
                  required
                  value={vodUrl}
                  onChange={(e) => setVodUrl(e.target.value)}
                  placeholder={getTranslation(currentLang, 'vodPlaceholder')}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Заметки и Статистика</label>
                <textarea
                  rows={2}
                  value={vodNotes}
                  onChange={(e) => setVodNotes(e.target.value)}
                  placeholder={getTranslation(currentLang, 'vodNotesPlaceholder')}
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30"
              >
                {getTranslation(currentLang, 'transmitProof')}
              </button>
            </form>
          )}
        </div>

        {/* Digital Signed Contracts List */}
        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-emerald-400" />
            <span>{getTranslation(currentLang, 'myCampaignContracts')}</span>
          </h3>

          {contracts.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 font-mono">
              Подписанных контрактов пока нет.
            </div>
          ) : (
            <div className="space-y-4">
              {contracts.map(ctr => (
                <div key={ctr.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{ctr.campaignTitle}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      ЭСКРОУ ЗАБЛОКИРОВАН
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 font-mono">Бренд: {ctr.brandName} • ${ctr.amount} {ctr.currency}</div>
                  <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-900">
                    Подписано ЭЦП: {new Date(ctr.signedByStreamerAt || Date.now()).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </section>
  );
};
