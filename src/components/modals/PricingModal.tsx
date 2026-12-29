import React from 'react';
import { Check, Crown, RotateCcw, Sparkles, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

const PRICES = {
  weekly: { amount: '$4.99', period: '/ week', badge: '' },
  quarterly: { amount: '$9.99', period: '/ mo · billed quarterly', badge: 'Most Popular' },
  annual: { amount: '$7.49', period: '/ mo · billed annually', badge: 'Save 40%' },
};

export const PricingModal: React.FC = () => {
  const { pricingOpen, setPricingOpen, quota, setPlan, resetQuotaDemo } = useAppStore();
  if (!pricingOpen) return null;

  const currentPrice = PRICES[quota.billingCycle];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#FAF9F5] shadow-2xl border border-[#e6e2d8]">
        <div className="px-6 py-5 border-b border-[#e6e2d8] flex items-center justify-between bg-white rounded-t-3xl">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-900">Chalkmind Plans</h2>
            <p className="text-xs text-slate-500 mt-0.5">Local demo billing toggle — switch freely to test Plus exports &amp; unlimited time!</p>
          </div>
          <button type="button" onClick={() => setPricingOpen(false)} className="p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-6">
          {/* Billing cycle switcher */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex bg-white border border-[#e6e2d8] p-1 rounded-2xl shadow-xs">
              {(['weekly', 'quarterly', 'annual'] as const).map((cycle) => (
                <button
                  key={cycle}
                  type="button"
                  onClick={() => setPlan(quota.plan, cycle)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors cursor-pointer ${
                    quota.billingCycle === cycle ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cycle}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {/* Free tier */}
            <div className={`rounded-3xl bg-white p-6 border-2 flex flex-col ${quota.plan === 'free' ? 'border-slate-900' : 'border-[#e6e2d8]'}`}>
              <div className="text-sm font-bold text-slate-500 uppercase tracking-wide">Free</div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="font-display text-4xl font-semibold text-slate-900">$0</span>
                <span className="text-xs text-slate-500">forever · no card required</span>
              </div>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700 flex-1">
                {[
                  '30-minute free trial upon starting',
                  'Then 2 × 10-minute lessons every day',
                  'Live voice + interactive whiteboard',
                  'All 3 modes: Topic, Homework, Exam Prep',
                  '10 languages switchable mid-lesson',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setPlan('free')}
                className={`mt-6 w-full py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                  quota.plan === 'free'
                    ? 'bg-slate-100 text-slate-700'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {quota.plan === 'free' ? 'Current Plan' : 'Switch to Free'}
              </button>
            </div>

            {/* Plus tier */}
            <div className={`rounded-3xl bg-slate-900 text-white p-6 border-2 relative overflow-hidden flex flex-col ${quota.plan === 'plus' ? 'border-amber-400' : 'border-slate-800'}`}>
              {currentPrice.badge && (
                <div className="absolute top-4 right-4 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-bold">
                  {currentPrice.badge}
                </div>
              )}
              <div className="flex items-center gap-1.5 text-sm font-bold text-amber-300 uppercase tracking-wide">
                <Crown className="w-4 h-4" />
                Chalkmind Plus
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-semibold">{currentPrice.amount}</span>
                <span className="text-xs text-slate-300">{currentPrice.period}</span>
              </div>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-200 flex-1">
                {[
                  'Unlimited active lesson time',
                  'Export whiteboards as HD PNG',
                  'Export standalone Offline HTML bundles',
                  'Unlimited Course Spaces & uploads',
                  'Full priority AI + neural TTS access',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => {
                  setPlan('plus');
                  setPricingOpen(false);
                }}
                className="mt-6 w-full py-2.5 rounded-xl bg-amber-400 text-slate-950 text-sm font-bold hover:bg-amber-300 transition-colors cursor-pointer"
              >
                {quota.plan === 'plus' ? 'Plus Active ✓' : 'Activate Plus (Free Demo)'}
              </button>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
            <span>
              Trial remaining: <strong>{Math.ceil(quota.trialRemainingSec / 60)} min</strong> · Today’s lessons used: <strong>{quota.dailyLessonsUsed}/2</strong>
            </span>
            <button
              type="button"
              onClick={resetQuotaDemo}
              className="inline-flex items-center gap-1 text-blue-600 font-semibold hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset 30-min trial
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
