import React from 'react';
import { Check, KeyRound, Sparkles, Volume2, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { AIProvider } from '../../types';

export const SettingsModal: React.FC = () => {
  const { settingsOpen, setSettingsOpen, settings, updateSettings, serverHealth } = useAppStore();
  if (!settingsOpen) return null;

  const providers: { id: AIProvider; title: string; desc: string; badge?: string }[] = [
    {
      id: 'gemini',
      title: 'Google Gemini',
      desc: 'Best for photos, fast step-by-step tutoring.',
      badge: serverHealth.hasGemini ? 'Server key active' : 'Free tier available',
    },
    {
      id: 'demo',
      title: 'Built-in Demo Mode',
      desc: 'Zero API key needed. Explore interactive lessons.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-[#e6e2d8]">
        <div className="sticky top-0 bg-white/95 backdrop-blur px-6 py-4 border-b border-slate-100 flex items-center justify-between z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Tutor & AI Settings</h2>
              <p className="text-xs text-slate-500">Keys stay locally in your browser and are sent only to your own proxy.</p>
            </div>
          </div>
          <button type="button" onClick={() => setSettingsOpen(false)} className="p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Provider selector */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2.5">
              AI Provider
            </label>
            <div className="grid gap-2.5">
              {providers.map((p) => {
                const active = settings.provider === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => updateSettings({ provider: p.id })}
                    className={`text-left p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex items-start justify-between gap-3 ${
                      active ? 'border-blue-600 bg-blue-50/60' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{p.title}</span>
                        {p.badge && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                            {p.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{p.desc}</p>
                    </div>
                    {active && <Check className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gemini config */}
          {settings.provider === 'gemini' && (
            <div className="space-y-3 rounded-2xl bg-[#FAF9F5] p-4 border border-[#e6e2d8]">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Gemini API Key</label>
                <input
                  type="password"
                  value={settings.geminiApiKey}
                  onChange={(e) => updateSettings({ geminiApiKey: e.target.value })}
                  placeholder={serverHealth.hasGemini ? 'Using server .env key (override optional)' : 'AIza...'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Gemini Model</label>
                <select
                  value={settings.geminiModel}
                  onChange={(e) => updateSettings({ geminiModel: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm outline-none focus:border-blue-600"
                >
                  <option value="gemini-2.5-flash">gemini-2.5-flash (Recommended, fast)</option>
                  <option value="gemini-2.5-pro">gemini-2.5-pro (Deepest reasoning)</option>
                  <option value="gemini-2.0-flash">gemini-2.0-flash</option>
                </select>
              </div>
            </div>
          )}

          {/* Voice */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Volume2 className="w-4 h-4" />
              Voice
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">Speak tutor explanations aloud</span>
              <button
                type="button"
                onClick={() => updateSettings({ voiceEnabled: !settings.voiceEnabled })}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                  settings.voiceEnabled ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${settings.voiceEnabled ? 'translate-x-5' : ''}`} />
              </button>
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                <span>Speaking Speed</span>
                <span>{settings.speechRate.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min="0.75"
                max="1.5"
                step="0.05"
                value={settings.speechRate}
                onChange={(e) => updateSettings({ speechRate: Number(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-[#FAF9F5] border-t border-[#e6e2d8] flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Changes save automatically
          </span>
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            className="px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-blue-600 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
