'use client';
import { useCallback, useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { Check, Plus, RefreshCw, Trash2 } from 'lucide-react';

const BACKEND = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';

async function sa(method: string, path: string, body?: any) {
  const token = Cookies.get('sa_token') ?? '';
  const res = await fetch(`${BACKEND}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.message ?? 'Request failed');
  return json;
}

type Tier = {
  id: string;
  key: string;
  name: string;
  description: string;
  price: number | null;
  priceUnit: string;
  period: string;
  popular: boolean;
  sortOrder: number;
  featureIds: string[];
};

type Feature = { id: string; name: string; sortOrder: number };

type Toast = { msg: string; ok: boolean } | null;

export default function PricingEditor() {
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingTier, setSavingTier] = useState<string | null>(null);
  const [newFeature, setNewFeature] = useState('');
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState<Toast>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await sa('GET', '/superadmin/pricing');
      setTiers(res.data?.tiers ?? []);
      setFeatures(res.data?.features ?? []);
    } catch (e: any) {
      showToast(e?.message ?? 'Failed to load pricing', false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const patchTier = (id: string, patch: Partial<Tier>) => {
    setTiers(prev => prev.map(t => (t.id === id ? { ...t, ...patch } : t)));
  };

  const saveTier = async (tier: Tier, msg = 'Tier updated') => {
    setSavingTier(tier.id);
    try {
      const res = await sa('PUT', `/superadmin/pricing/tiers/${tier.id}`, {
        name: tier.name,
        description: tier.description,
        price: tier.price,
        priceUnit: tier.priceUnit,
        period: tier.period,
        popular: tier.popular,
        featureIds: tier.featureIds,
      });
      showToast(res.message ?? msg);
    } catch (e: any) {
      showToast(e?.message ?? 'Failed to save tier', false);
    } finally {
      setSavingTier(null);
    }
  };

  const toggleFeature = (tier: Tier, featureId: string) => {
    const has = tier.featureIds.includes(featureId);
    const nextIds = has ? tier.featureIds.filter(id => id !== featureId) : [...tier.featureIds, featureId];
    const next = { ...tier, featureIds: nextIds };
    patchTier(tier.id, { featureIds: nextIds });
    saveTier(next, 'Features updated');
  };

  const addFeature = async () => {
    const name = newFeature.trim();
    if (!name) return;
    setAdding(true);
    try {
      const res = await sa('POST', '/superadmin/pricing/features', { name });
      setFeatures(prev => [...prev, res.data]);
      setNewFeature('');
      showToast(res.message ?? 'Feature added');
    } catch (e: any) {
      showToast(e?.message ?? 'Failed to add feature', false);
    } finally {
      setAdding(false);
    }
  };

  const removeFeature = async (feature: Feature) => {
    if (!confirm(`Remove "${feature.name}" from the feature list and every tier?`)) return;
    try {
      const res = await sa('DELETE', `/superadmin/pricing/features/${feature.id}`);
      setFeatures(prev => prev.filter(f => f.id !== feature.id));
      setTiers(prev => prev.map(t => ({ ...t, featureIds: t.featureIds.filter(id => id !== feature.id) })));
      showToast(res.message ?? 'Feature removed');
    } catch (e: any) {
      showToast(e?.message ?? 'Failed to remove feature', false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-64 bg-gray-900 border border-gray-800 rounded-2xl animate-pulse" />)}
        </div>
        <div className="h-72 bg-gray-900 border border-gray-800 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {toast && (
        <div className={`fixed top-4 right-4 z-[9999] px-5 py-3 rounded-xl text-sm font-semibold shadow-2xl
          ${toast.ok ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
          {toast.msg}
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Pricing packages</h2>
          <p className="text-sm text-gray-400">Set the price of each tier (charged per student by default) and choose which features are included. Empty price shows “Custom pricing” on the website.</p>
        </div>
        <button
          onClick={load}
          className="bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 rounded-xl px-4 py-2 text-sm flex items-center gap-2 transition-colors"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Tier cards */}
      <div className="grid gap-4 lg:grid-cols-3">
        {tiers.map(tier => (
          <div key={tier.id} className="bg-gray-900 rounded-2xl border border-gray-800 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-bold text-white">{tier.name || tier.key}</p>
                <p className="text-xs text-gray-500 font-mono uppercase">{tier.key}</p>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={tier.popular}
                  onChange={e => patchTier(tier.id, { popular: e.target.checked })}
                  className="h-4 w-4 accent-purple-600"
                />
                Most popular
              </label>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase block mb-1">Package name</label>
              <input
                value={tier.name}
                onChange={e => patchTier(tier.id, { name: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase block mb-1">Description</label>
              <textarea
                rows={2}
                value={tier.description}
                onChange={e => patchTier(tier.id, { description: e.target.value })}
                placeholder="Who is this package for?"
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm resize-none focus:outline-none focus:border-purple-500 placeholder:text-gray-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-gray-400 uppercase block mb-1">
                  Price ({tier.priceUnit === 'student' ? '₦ / student' : '₦ / school'})
                </label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={tier.price ?? ''}
                  onChange={e => patchTier(tier.id, { price: e.target.value === '' ? null : Number(e.target.value) })}
                  placeholder="Custom"
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-purple-500 placeholder:text-gray-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-400 uppercase block mb-1">Billed per</label>
                <select
                  value={tier.priceUnit}
                  onChange={e => patchTier(tier.id, { priceUnit: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-purple-500"
                >
                  <option value="student">Student</option>
                  <option value="school">School</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase block mb-1">Billing period</label>
              <input
                value={tier.period}
                onChange={e => patchTier(tier.id, { period: e.target.value })}
                placeholder="per term"
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-purple-500 placeholder:text-gray-500"
              />
            </div>

            <button
              onClick={() => saveTier(tier)}
              disabled={savingTier === tier.id}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-semibold disabled:opacity-50 transition-colors"
            >
              {savingTier === tier.id ? 'Saving…' : `Save ${tier.name || 'tier'}`}
            </button>
          </div>
        ))}
      </div>

      {/* Feature matrix */}
      <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
        <div className="p-5 border-b border-gray-800 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-bold text-white">Features by tier</h3>
            <p className="text-xs text-gray-400 mt-1">Tick a feature to include it in that package — changes are saved instantly.</p>
          </div>
          <div className="flex gap-2">
            <input
              value={newFeature}
              onChange={e => setNewFeature(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') addFeature(); }}
              placeholder="New feature…"
              className="bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-purple-500 placeholder:text-gray-500"
            />
            <button
              onClick={addFeature}
              disabled={adding || !newFeature.trim()}
              className="bg-purple-600 hover:bg-purple-700 text-white rounded-xl px-4 py-2 text-sm font-semibold flex items-center gap-1.5 disabled:opacity-40 transition-colors"
            >
              <Plus size={15} /> Add
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[560px]">
            <thead className="border-b border-gray-800">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Feature</th>
                {tiers.map(t => (
                  <th key={t.id} className="px-4 py-3 text-center text-xs font-semibold text-gray-300 uppercase w-28">{t.name || t.key}</th>
                ))}
                <th className="px-4 py-3 w-12" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {features.map(f => (
                <tr key={f.id} className="hover:bg-gray-800/40 transition-colors">
                  <td className="px-5 py-3 text-gray-200 font-medium">{f.name}</td>
                  {tiers.map(t => {
                    const active = t.featureIds.includes(f.id);
                    return (
                      <td key={t.id} className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => toggleFeature(t, f.id)}
                          disabled={savingTier === t.id}
                          aria-label={`${f.name} in ${t.name}`}
                          className={`h-6 w-6 rounded-lg inline-flex items-center justify-center transition-colors disabled:opacity-50 ${
                            active
                              ? 'bg-purple-600 text-white hover:bg-purple-700'
                              : 'bg-gray-800 border border-gray-700 text-transparent hover:border-gray-500'
                          }`}
                        >
                          <Check size={14} />
                        </button>
                      </td>
                    );
                  })}
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => removeFeature(f)}
                      title="Remove feature"
                      className="p-1.5 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded-lg transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {features.length === 0 && (
                <tr>
                  <td colSpan={tiers.length + 2} className="px-5 py-8 text-center text-gray-500">No features yet — add one above.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
