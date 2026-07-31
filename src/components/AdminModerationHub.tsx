import React, { useState, useEffect } from 'react';
import { ShieldCheck, AlertOctagon, Plus, RefreshCw, FileText, Lock, Users, Activity, CheckCircle2 } from 'lucide-react';
import { ModerationRule, AuditLog, LanguageCode } from '../types';
import { getTranslation } from '../i18n/translations';

interface AdminModerationHubProps {
  currentLang: LanguageCode;
}

export const AdminModerationHub: React.FC<AdminModerationHubProps> = ({ currentLang }) => {
  const [rules, setRules] = useState<ModerationRule[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  // New Rule Modal
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newKeywords, setNewKeywords] = useState('');
  const [newSeverity, setNewSeverity] = useState<'high' | 'medium' | 'low'>('high');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [rulesRes, logsRes] = await Promise.all([
        fetch('/api/moderation-rules'),
        fetch('/api/audit-logs')
      ]);
      const rulesData = await rulesRes.json();
      const logsData = await logsRes.json();
      setRules(rulesData);
      setAuditLogs(logsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName) return;

    try {
      const res = await fetch('/api/moderation-rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryName: newCategoryName,
          description: newDescription,
          keywords: newKeywords.split(',').map(s => s.trim()),
          severity: newSeverity
        })
      });
      const data = await res.json();
      if (data.rule) {
        setRules([data.rule, ...rules]);
        setNewCategoryName('');
        setNewDescription('');
        setNewKeywords('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      
      {/* Header */}
      <div className="p-8 rounded-3xl bg-slate-900/80 border border-amber-500/30 backdrop-blur-md shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-amber-400 font-mono text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>{getTranslation(currentLang, 'moderationRuleTitle')}</span>
          </div>
          <h2 className="mt-2 text-2xl font-extrabold text-white">{getTranslation(currentLang, 'adminHubTitle')}</h2>
          <p className="text-xs text-slate-400 font-mono mt-1">
            {getTranslation(currentLang, 'adminHubSub')}
          </p>
        </div>

        <button
          onClick={fetchData}
          className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-mono flex items-center gap-2 hover:bg-slate-700"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{getTranslation(currentLang, 'refreshLogs')}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Dynamic Moderation Rules Editor */}
        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <AlertOctagon className="w-5 h-5 text-amber-400" />
              <span>{getTranslation(currentLang, 'prohibitedPolicyRules')}</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">{rules.length} {getTranslation(currentLang, 'activeRules')}</span>
          </div>

          {/* Add Rule Form */}
          <form onSubmit={handleAddRule} className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
            <div className="text-xs font-bold text-amber-300 font-mono">{getTranslation(currentLang, 'addPolicyRule')}</div>
            
            <input
              type="text"
              required
              placeholder={getTranslation(currentLang, 'policyCategoryPlaceholder')}
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
            />

            <input
              type="text"
              placeholder={getTranslation(currentLang, 'descriptionRegulatory')}
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
            />

            <input
              type="text"
              placeholder={getTranslation(currentLang, 'keywordsComma')}
              value={newKeywords}
              onChange={(e) => setNewKeywords(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
            />

            <div className="flex items-center justify-between pt-1">
              <select
                value={newSeverity}
                onChange={(e: any) => setNewSeverity(e.target.value)}
                className="bg-slate-900 border border-slate-800 text-xs text-slate-300 rounded-lg px-2 py-1.5"
              >
                <option value="high">{getTranslation(currentLang, 'severityHigh')}</option>
                <option value="medium">{getTranslation(currentLang, 'severityMedium')}</option>
                <option value="low">{getTranslation(currentLang, 'severityLow')}</option>
              </select>

              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                <span>{getTranslation(currentLang, 'injectPolicyRule')}</span>
              </button>
            </div>
          </form>

          {/* Rules List */}
          <div className="space-y-3">
            {rules.map((rule) => (
              <div key={rule.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{rule.categoryName}</span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                    rule.severity === 'high' ? 'bg-red-500/10 text-red-400 border-red-500/30' : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  }`}>
                    {rule.severity.toUpperCase()} SEVERITY
                  </span>
                </div>
                <p className="text-xs text-slate-400">{rule.description}</p>
                <div className="flex flex-wrap gap-1 font-mono text-[10px]">
                  {rule.keywords.map((kw, i) => (
                    <span key={i} className="px-1.5 py-0.5 bg-slate-900 text-slate-300 rounded border border-slate-800">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Escrow & System Audit Logs */}
        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              <span>{getTranslation(currentLang, 'immutableAuditTrail')}</span>
            </h3>
            <span className="text-xs font-mono text-cyan-400">RBAC Verified</span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="flex items-center justify-between text-slate-400 text-[10px]">
                  <span className="text-cyan-400 font-bold">{log.action}</span>
                  <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                </div>
                <div className="text-white font-sans text-xs mt-1">{log.details}</div>
                <div className="text-[10px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-900">
                  <span>Actor: {log.actor} ({log.actorRole})</span>
                  <span>IP: {log.ipAddress}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </section>
  );
};
