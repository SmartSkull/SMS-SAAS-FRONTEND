'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2, XCircle, Trash2, Edit2, LogOut, RefreshCw,
  Search, Shield, Building2, Users, Clock, Ban, KeyRound, X, Eye, EyeOff,
} from 'lucide-react';
import Cookies from 'js-cookie';
import PricingEditor from '@/components/superadmin/PricingEditor';

const BACKEND = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';

function useToken() {
  return Cookies.get('sa_token') ?? '';
}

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

type School = {
  id: string; name: string; slug: string; email: string; contactName: string;
  telephone: string; city: string; state: string; logo: string | null;
  status: 'ACTIVE' | 'PENDING' | 'SUSPENDED'; userCount: number;
  primaryColor: string; secondaryColor: string; accentColor: string;
  slogan: string; motto: string; description: string; principal: string;
  website: string; address: string; country: string;
  contactEmail: string; createdAt: string;
};

const STATUS_BADGE: Record<string, string> = {
  ACTIVE:    'bg-green-500/20 text-green-400 border-green-500/30',
  PENDING:   'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  SUSPENDED: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export default function SuperAdminDashboard() {
  const router = useRouter();
  const [schools, setSchools] = useState<School[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [acting, setActing] = useState<string | null>(null);
  const [editModal, setEditModal] = useState<School | null>(null);
  const [editForm, setEditForm] = useState<Partial<School>>({});
  const [pwModal, setPwModal] = useState<School | null>(null);
  const [newPw, setNewPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [tab, setTab] = useState<'schools' | 'pricing'>('schools');

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  };

  // Guard — redirect to login if no token
  useEffect(() => {
    if (!Cookies.get('sa_token')) router.replace('/superadmin/login');
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [schoolsRes, statsRes] = await Promise.all([
        sa('GET', `/superadmin/schools?status=${statusFilter}&search=${search}`),
        sa('GET', '/superadmin/stats'),
      ]);
      setSchools(schoolsRes.data ?? []);
      setStats(statsRes.data);
    } catch (e: any) {
      if (e?.message?.includes('401') || e?.message?.includes('403')) {
        router.replace('/superadmin/login');
      }
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const action = async (id: string, endpoint: string, label: string) => {
    setActing(id + endpoint);
    try {
      const res = await sa('POST', `/superadmin/schools/${id}/${endpoint}`);
      showToast(res.message ?? label);
      load();
    } catch (e: any) { showToast(e?.message ?? 'Failed', false); }
    finally { setActing(null); }
  };

  const deleteSchool = async (school: School) => {
    if (!confirm(`Delete "${school.name}"? This cannot be undone.`)) return;
    setActing(school.id + 'delete');
    try {
      const res = await sa('DELETE', `/superadmin/schools/${school.id}`);
      showToast(res.message ?? 'Deleted');
      load();
    } catch (e: any) { showToast(e?.message ?? 'Failed', false); }
    finally { setActing(null); }
  };

  const saveEdit = async () => {
    if (!editModal) return;
    try {
      const res = await sa('PUT', `/superadmin/schools/${editModal.id}`, editForm);
      showToast(res.message ?? 'Updated');
      setEditModal(null);
      load();
    } catch (e: any) { showToast(e?.message ?? 'Failed', false); }
  };

  const savePassword = async () => {
    if (!pwModal) return;
    try {
      const res = await sa('POST', `/superadmin/schools/${pwModal.id}/reset-password`, { password: newPw });
      showToast(res.message ?? 'Password reset');
      setPwModal(null);
      setNewPw('');
    } catch (e: any) { showToast(e?.message ?? 'Failed', false); }
  };

  const logout = () => {
    Cookies.remove('sa_token'); Cookies.remove('sa_refresh');
    router.replace('/superadmin/login');
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-[9999] px-5 py-3 rounded-xl text-sm font-semibold shadow-2xl
          ${toast.ok ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
          {toast.msg}
        </div>
      )}

      {/* Nav */}
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center">
            <Shield size={18} className="text-white" />
          </div>
          <span className="font-bold text-white">Super Admin Dashboard</span>
          <div className="ml-4 flex items-center gap-1 bg-gray-800/60 border border-gray-800 rounded-xl p-1">
            <button
              onClick={() => setTab('schools')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === 'schools' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Schools
            </button>
            <button
              onClick={() => setTab('pricing')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === 'pricing' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Pricing
            </button>
          </div>
        </div>
        <button onClick={logout} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
          <LogOut size={16} /> Logout
        </button>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">

        {tab === 'pricing' ? (
          <PricingEditor />
        ) : (
          <>
        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Schools', value: stats.total,     icon: Building2, color: 'text-blue-400' },
              { label: 'Active',         value: stats.active,    icon: CheckCircle2, color: 'text-green-400' },
              { label: 'Pending',        value: stats.pending,   icon: Clock, color: 'text-yellow-400' },
              { label: 'Total Users',    value: stats.totalUsers, icon: Users, color: 'text-purple-400' },
            ].map(s => (
              <div key={s.label} className="bg-gray-900 rounded-2xl border border-gray-800 p-4">
                <s.icon size={20} className={`${s.color} mb-2`} />
                <p className="text-2xl font-bold text-white">{s.value}</p>
                <p className="text-xs text-gray-400">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search schools…"
              className="w-full bg-gray-900 border border-gray-700 text-white rounded-xl pl-9 pr-4 py-2.5 text-sm
                         placeholder:text-gray-500 focus:outline-none focus:border-purple-500" />
          </div>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="bg-gray-900 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none">
            <option value="">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
          <button onClick={load} className="bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300
                                           rounded-xl px-4 py-2.5 text-sm flex items-center gap-2 transition-colors">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {/* Schools Table */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
          {loading ? (
            <div className="p-8 space-y-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-gray-800 rounded-xl animate-pulse" />)}
            </div>
          ) : schools.length === 0 ? (
            <div className="p-12 text-center text-gray-500">No schools found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-gray-800">
                  <tr>
                    {['School', 'Contact', 'Status', 'Users', 'Registered', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {schools.map(s => (
                    <tr key={s.id} className="hover:bg-gray-800/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {s.logo
                            ? <img src={s.logo} className="w-9 h-9 rounded-lg object-cover border border-gray-700" alt="" />
                            : <div className="w-9 h-9 rounded-lg bg-gray-800 flex items-center justify-center text-gray-400 font-bold">
                                {s.name[0]}
                              </div>}
                          <div>
                            <p className="font-semibold text-white">{s.name}</p>
                            <p className="text-xs text-gray-400 font-mono">{s.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-gray-300">{s.contactName || '—'}</p>
                        <p className="text-xs text-gray-500">{s.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${STATUS_BADGE[s.status] ?? ''}`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-300">{s.userCount}</td>
                      <td className="px-4 py-3 text-gray-400 text-xs">
                        {new Date(s.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 flex-wrap">
                          {s.status !== 'ACTIVE' && (
                            <button onClick={() => action(s.id, 'approve', 'Approved')}
                              disabled={!!acting}
                              title="Approve"
                              className="p-1.5 bg-green-600/20 hover:bg-green-600/40 text-green-400 rounded-lg transition-colors disabled:opacity-40">
                              <CheckCircle2 size={15} />
                            </button>
                          )}
                          {s.status === 'ACTIVE' && (
                            <button onClick={() => action(s.id, 'unapprove', 'Unapproved')}
                              disabled={!!acting}
                              title="Unapprove"
                              className="p-1.5 bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-400 rounded-lg transition-colors disabled:opacity-40">
                              <XCircle size={15} />
                            </button>
                          )}
                          {s.status !== 'SUSPENDED' && (
                            <button onClick={() => action(s.id, 'suspend', 'Suspended')}
                              disabled={!!acting}
                              title="Suspend"
                              className="p-1.5 bg-orange-600/20 hover:bg-orange-600/40 text-orange-400 rounded-lg transition-colors disabled:opacity-40">
                              <Ban size={15} />
                            </button>
                          )}
                          <button onClick={() => { setEditModal(s); setEditForm({ name: s.name, slug: s.slug, email: s.email, contactName: s.contactName, telephone: s.telephone, address: s.address, city: s.city, state: s.state, website: s.website, primaryColor: s.primaryColor, secondaryColor: s.secondaryColor, accentColor: s.accentColor, slogan: s.slogan, principal: s.principal }); }}
                            title="Edit"
                            className="p-1.5 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 rounded-lg transition-colors">
                            <Edit2 size={15} />
                          </button>
                          <button onClick={() => { setPwModal(s); setNewPw(''); }}
                            title="Reset Admin Password"
                            className="p-1.5 bg-purple-600/20 hover:bg-purple-600/40 text-purple-400 rounded-lg transition-colors">
                            <KeyRound size={15} />
                          </button>
                          <button onClick={() => deleteSchool(s)}
                            disabled={!!acting}
                            title="Delete"
                            className="p-1.5 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded-lg transition-colors disabled:opacity-40">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
          </>
        )}
      </div>

      {/* Edit Modal */}
      {editModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl border border-gray-700 w-full max-w-lg max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <h2 className="font-bold text-white">Edit — {editModal.name}</h2>
              <button onClick={() => setEditModal(null)}><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {[
                ['name',         'School Name',    'text'],
                ['slug',         'Slug',           'text'],
                ['email',        'Email',          'email'],
                ['contactName',  'Contact Name',   'text'],
                ['telephone',    'Phone',          'tel'],
                ['address',      'Address',        'text'],
                ['city',         'City',           'text'],
                ['state',        'State',          'text'],
                ['website',      'Website',        'url'],
                ['slogan',       'Slogan',         'text'],
                ['principal',    'Principal Name', 'text'],
              ].map(([key, label, type]) => (
                <div key={key}>
                  <label className="text-xs font-semibold text-gray-400 uppercase block mb-1">{label}</label>
                  <input type={type}
                    value={(editForm as any)[key] ?? ''}
                    onChange={e => setEditForm(p => ({ ...p, [key]: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm
                               focus:outline-none focus:border-purple-500" />
                </div>
              ))}
              <div className="grid grid-cols-3 gap-3">
                {[['primaryColor','Primary'],['secondaryColor','Secondary'],['accentColor','Accent']].map(([k,l]) => (
                  <div key={k}>
                    <label className="text-xs font-semibold text-gray-400 uppercase block mb-1">{l}</label>
                    <input type="color" value={(editForm as any)[k] ?? '#000000'}
                      onChange={e => setEditForm(p => ({ ...p, [k]: e.target.value }))}
                      className="w-full h-10 rounded-xl border border-gray-700 bg-gray-800 cursor-pointer" />
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-3 px-6 py-4 border-t border-gray-800">
              <button onClick={() => setEditModal(null)} className="flex-1 py-2.5 border border-gray-700 text-gray-300 rounded-xl text-sm hover:bg-gray-800">Cancel</button>
              <button onClick={saveEdit} className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-semibold">Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {pwModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl border border-gray-700 w-full max-w-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <h2 className="font-bold text-white">Reset Admin Password</h2>
              <button onClick={() => setPwModal(null)}><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-gray-400">Reset password for all admins of <strong className="text-white">{pwModal.name}</strong>.</p>
              <div>
                <label className="text-xs font-semibold text-gray-400 uppercase block mb-1">New Password</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} value={newPw}
                    onChange={e => setNewPw(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm
                               focus:outline-none focus:border-purple-500" />
                  <button type="button" onClick={() => setShowPw(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
            </div>
            <div className="flex gap-3 px-6 pb-6">
              <button onClick={() => setPwModal(null)} className="flex-1 py-2.5 border border-gray-700 text-gray-300 rounded-xl text-sm hover:bg-gray-800">Cancel</button>
              <button onClick={savePassword} className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-semibold">Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
