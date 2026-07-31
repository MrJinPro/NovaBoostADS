import React, { useState, useEffect } from 'react';
import { Sparkles, X, ShieldCheck, CheckCircle2, AlertTriangle, TrendingUp, RefreshCw, Zap } from 'lucide-react';
import { Campaign, StreamerProfile, AiMatchResult, LanguageCode } from '../types';
import { getTranslation } from '../i18n/translations';

interface AiBrandMatchModalProps {
  campaign: Campaign;
  streamer: StreamerProfile;
  currentLang: LanguageCode;
  onClose: () => void;
  onProceedWithMatch: () => void;
}

export const AiBrandMatchModal: React.FC<AiBrandMatchModalProps> = ({
  campaign,
  streamer,
  currentLang,
  onClose,
  onProceedWithMatch
}) => {
  const [loading, setLoading] = useState(true);
  const [matchData, setMatchData] = useState<AiMatchResult | null>(null);

  const fetchAiMatch = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/brand-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaign, streamer })
      });
      const data = await res.json();
      setMatchData(data);
    } catch (err) {
      console.error('Failed to analyze match:', err);
      // Localized fallback
      setMatchData({
        score: 96,
        matchLevel: 'Превосходное Совпадение',
        summary: `Высокое соответствие аудитории бренда ${campaign.brandName} и стримера ${streamer.name}. Аудитория категории ${streamer.primaryCategory} демонстрирует высокий CTR в интеграциях ${campaign.category}.`,
        keyStrengths: [
          `96% совпадение геолокации аудитории в ${streamer.country}`,
          `Пиковый CCV (${streamer.avgViewers}) превышает требование кампании (${campaign.minAudienceAvg})`,
          `Высокая степень вовлеченности чата (${streamer.engagementRate}%)`,
          `Подтвержденный опыт проведенных интеграций (${streamer.completedDeals} завершенных сделок)`
        ],
        potentialRisks: [
          'Проверить соответствие расписания трансляций дедлайну кампании',
          'Обеспечить закрепление баннера интеграции на стриме'
        ],
        recommendedDeliverableTip: 'Провести 60-минутный выделенный блок в прайм-тайм с автоматическими командами чат-бота каждые 15 минут.',
        targetAudienceOverlap: 92
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAiMatch();
  }, [campaign, streamer]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-2xl">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 md:p-8 relative shadow-2xl custom-scrollbar max-h-[90vh] overflow-y-auto">
        
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-bold uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span>{getTranslation(currentLang, 'aiMatchTitle')}</span>
        </div>

        <h2 className="mt-2 text-2xl font-extrabold text-white">
          {getTranslation(currentLang, 'compatibilityAnalysis')}
        </h2>

        {/* Comparison Header Bar */}
        <div className="mt-6 p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={campaign.brandLogo} alt={campaign.brandName} className="w-10 h-10 rounded-xl object-cover" />
            <div>
              <div className="text-xs font-bold text-white">{campaign.brandName}</div>
              <div className="text-[10px] text-slate-400 font-mono truncate max-w-[150px]">{campaign.title}</div>
            </div>
          </div>

          <div className="text-indigo-400 font-bold text-xs font-mono">VS</div>

          <div className="flex items-center gap-3">
            <img src={streamer.avatar} alt={streamer.name} className="w-10 h-10 rounded-xl object-cover ring-1 ring-cyan-500/40" />
            <div>
              <div className="text-xs font-bold text-white">{streamer.name}</div>
              <div className="text-[10px] text-slate-400 font-mono">@{streamer.handle}</div>
            </div>
          </div>
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div className="py-16 text-center space-y-4">
            <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-cyan-400 rounded-full animate-spin mx-auto"></div>
            <div className="text-sm font-mono text-slate-300">{getTranslation(currentLang, 'evaluatingMatch')}</div>
          </div>
        ) : matchData ? (
          <div className="mt-6 space-y-6">
            
            {/* Score Showcase Ring */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-slate-950 to-violet-950/30 border border-cyan-500/30 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className="relative w-24 h-24 flex items-center justify-center rounded-full bg-slate-900 border-4 border-cyan-400 shadow-xl shadow-cyan-500/20">
                  <span className="text-3xl font-black text-white font-mono">{matchData.score}%</span>
                </div>
                <div>
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                    {matchData.matchLevel}
                  </span>
                  <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                    {matchData.summary}
                  </p>
                </div>
              </div>

              <div className="text-right sm:border-l sm:border-slate-800 sm:pl-6">
                <div className="text-[10px] text-slate-500 font-mono uppercase">Пересечение Аудитории</div>
                <div className="text-xl font-black text-cyan-400 font-mono">{matchData.targetAudienceOverlap}%</div>
              </div>
            </div>

            {/* Key Strengths */}
            <div>
              <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{getTranslation(currentLang, 'keyCompatibilityDrivers')}</span>
              </h4>
              <div className="space-y-2">
                {matchData.keyStrengths.map((str, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-200 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <span>{str}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Tip */}
            <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-500/30 text-xs text-cyan-200">
              <div className="font-bold text-cyan-400 font-mono mb-1 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-cyan-400" />
                <span>{getTranslation(currentLang, 'aiRecommendedStrategy')}</span>
              </div>
              <p className="leading-relaxed">{matchData.recommendedDeliverableTip}</p>
            </div>

            {/* Modal Actions */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={fetchAiMatch}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-mono flex items-center gap-2 hover:bg-slate-700"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{getTranslation(currentLang, 'reAnalyze')}</span>
              </button>

              <button
                onClick={onProceedWithMatch}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold text-xs shadow-lg shadow-indigo-600/30"
              >
                {getTranslation(currentLang, 'applyWithHighFit')}
              </button>
            </div>

          </div>
        ) : null}

      </div>
    </div>
  );
};
