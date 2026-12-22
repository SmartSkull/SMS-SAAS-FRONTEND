'use client';
import { ArrowRight, Bell, BookOpen, Bus, CheckCircle2, MapPin, Search } from 'lucide-react';

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-[1.25rem] border border-[#e5e4e7] bg-white shadow-[0_28px_70px_-32px_rgba(25,23,28,0.55)]">
      {/* browser strip */}
      <div className="flex items-center gap-2 border-b border-[#e5e4e7] bg-[#fbfbfb] px-3 py-2">
        <span className="flex gap-1">
          <span className="h-2 w-2 rounded-full bg-[#e5e4e7]" />
          <span className="h-2 w-2 rounded-full bg-[#e5e4e7]" />
          <span className="h-2 w-2 rounded-full bg-[#e5e4e7]" />
        </span>
      </div>

      {/* portal top bar */}
      <div className="flex items-center gap-2 border-b border-[#e5e4e7] px-3.5 py-2">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#2563eb] text-[7px] font-black text-white">SC</span>
        <span className="text-[10px] font-extrabold tracking-[-0.01em] text-[#19171c]">Smart Campus</span>
        <span className="ml-1 hidden rounded-full bg-[#f2f1f3] px-2 py-0.5 text-[9px] font-semibold text-[#2d2933] sm:inline">Ss-2 · Student</span>
        <span className="ml-auto flex items-center gap-2 text-[#97979b]">
          <Bell size={11} />
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#dbeafe] text-[8px] font-black text-[#2563eb]">AO</span>
        </span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col p-3.5">{children}</div>
    </div>
  );
}

function Head({ title, chip }: { title: string; chip?: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h4 className="truncate text-[13px] font-extrabold tracking-[-0.02em] text-[#19171c]">{title}</h4>
      {chip && (
        <span className="shrink-0 rounded-full bg-[#dbeafe] px-2 py-0.5 text-[9px] font-bold text-[#2563eb]">{chip}</span>
      )}
    </div>
  );
}

function Stat({ label, value, tone, delay = 0 }: { label: string; value: string; tone?: boolean; delay?: number }) {
  return (
    <div
      className={`jt-pop min-w-0 rounded-lg border px-2 py-1.5 ${
        tone ? 'border-[#bfdbfe] bg-[#eff6ff]' : 'border-[#e5e4e7] bg-[#fbfbfb]'
      }`}
      style={{ animationDelay: `${delay}s` }}
    >
      <p className="truncate text-[8px] font-bold uppercase tracking-wider text-[#97979b]">{label}</p>
      <p className="truncate text-[12px] font-black leading-tight tracking-[-0.01em] text-[#19171c]">{value}</p>
    </div>
  );
}

function Bar({ pct, delay = 0.2 }: { pct: number; delay?: number }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f2f1f3]">
      <div
        className="jt-grow jt-grow-from-left h-full rounded-full bg-[#2563eb]"
        style={{ width: `${pct}%`, animationDelay: `${delay}s` }}
      />
    </div>
  );
}

function AcademicUi() {
  const rows = [
    ['Mathematics', '32', '54', '86', 'A1'],
    ['English Language', '30', '47', '77', 'A1'],
    ['Physics', '28', '39', '67', 'B3'],
    ['Chemistry', '33', '38', '71', 'B2'],
  ];
  return (
    <Frame>
      <Head title="Results" chip="Published" />
      <div className="mt-2.5 grid grid-cols-3 gap-1.5">
        <Stat label="Average" value="75.3%" tone delay={0.05} />
        <Stat label="Position" value="4th / 32" delay={0.1} />
        <Stat label="Subjects" value="4" delay={0.15} />
      </div>
      <div className="mt-2.5 flex min-h-0 flex-1 flex-col">
        <div className="grid grid-cols-[1fr_26px_28px_30px_26px] gap-x-1.5 border-b border-[#e5e4e7] pb-1.5 text-[8px] font-bold uppercase tracking-wider text-[#97979b]">
          <span>Subject</span>
          <span className="text-right">Tst</span>
          <span className="text-right">Exm</span>
          <span className="text-right">Tot</span>
          <span className="text-right">Grd</span>
        </div>
        <div className="flex flex-1 flex-col justify-center divide-y divide-[#f2f1f3]">
          {rows.map(([s, t, e, tot, g], i) => (
            <div
              key={s}
              className="jt-row-in grid grid-cols-[1fr_26px_28px_30px_26px] items-center gap-x-1.5 py-1.5"
              style={{ animationDelay: `${0.2 + i * 0.08}s` }}
            >
              <span className="truncate text-[10px] font-semibold text-[#19171c]">{s}</span>
              <span className="text-right text-[9px] tabular-nums text-[#6e6e73]">{t}</span>
              <span className="text-right text-[9px] tabular-nums text-[#6e6e73]">{e}</span>
              <span className="text-right text-[10px] font-bold tabular-nums text-[#19171c]">{tot}</span>
              <span className="text-right">
                <span className="inline-block rounded-md bg-[#dbeafe] px-1 py-0.5 text-[8px] font-bold text-[#2563eb]">{g}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-1.5 flex items-center justify-between rounded-lg bg-[#fbfbfb] px-2 py-1.5 text-[9px] font-semibold text-[#2d2933]">
        <span>Cumulative average</span>
        <span className="font-black text-[#19171c]">78.1%</span>
      </div>
    </Frame>
  );
}

function GpsUi() {
  return (
    <Frame>
      <Head title="Live transport" chip="LIVE" />
      <div className="relative mt-2.5 min-h-[150px] flex-1 overflow-hidden rounded-xl border border-[#e5e4e7] bg-[#eef4fb]">
        <svg viewBox="0 0 400 170" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <rect width="400" height="170" fill="#eef4fb" />
          <g stroke="#dbe4ef" strokeWidth="7">
            <path d="M-10 42 H410" />
            <path d="M-10 112 H410" />
            <path d="M92 -10 V180" />
            <path d="M238 -10 V180" />
            <path d="M332 -10 V180" />
          </g>
          <g stroke="#ffffff" strokeWidth="1.5">
            <path d="M-10 42 H410" />
            <path d="M-10 112 H410" />
            <path d="M92 -10 V180" />
            <path d="M238 -10 V180" />
            <path d="M332 -10 V180" />
          </g>
          <path
            d="M56 132 C 108 122, 118 84, 168 82 S 246 60, 296 38"
            fill="none"
            stroke="#2563eb"
            strokeWidth="4"
            strokeLinecap="round"
            className="jt-route"
          />
          <circle cx="56" cy="132" r="6" fill="#fff" stroke="#2563eb" strokeWidth="3" />
          <g transform="translate(168 82)">
            <circle r="11" fill="#2563eb" className="jt-ping" />
            <circle r="10" fill="#2563eb" />
            <circle r="4" fill="#fff" />
          </g>
          <circle cx="296" cy="38" r="6" fill="#fff" stroke="#f59e0b" strokeWidth="3" />
        </svg>
        <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold text-[#19171c] shadow-sm">
          Route A · 12 stops
        </span>
        <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold text-[#19171c] shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> ETA 2 min
        </span>
      </div>
      <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-[#e5e4e7] bg-[#fbfbfb] p-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#dbeafe] text-[#2563eb]">
          <Bus size={14} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-extrabold text-[#19171c]">Bus LG-123-AA</p>
          <p className="truncate text-[9px] font-medium text-[#6e6e73]">Route A · Mr T. Bello</p>
        </div>
        <span className="shrink-0 rounded-full bg-[#dbeafe] px-2 py-0.5 text-[9px] font-bold text-[#2563eb]">18 / 22</span>
      </div>
    </Frame>
  );
}

function PaymentsUi() {
  const items = [['Tuition', '₦70,000'], ['Bus fee', '₦15,000']];
  return (
    <Frame>
      <Head title="Fees & payments" chip="First Term" />
      <div className="relative mt-2.5 overflow-hidden rounded-xl bg-gradient-to-br from-[#2563eb] to-[#1d4ed8] p-3 text-white shadow-[0_16px_30px_-18px_rgba(37,99,235,0.9)]">
        <p className="text-[8px] font-bold uppercase tracking-wider text-white/70">Outstanding balance</p>
        <p className="mt-0.5 text-[22px] font-black leading-none tracking-[-0.02em]">₦85,000</p>
        <div className="mt-2 flex items-center justify-between text-[9px] font-medium text-white/85">
          <span>2026/2027 · First Term</span>
          <span>Due 30 Jan</span>
        </div>
        <span className="pointer-events-none absolute -right-5 -top-7 h-20 w-20 rounded-full bg-white/10" />
        <span className="pointer-events-none absolute -bottom-8 -left-4 h-16 w-16 rounded-full bg-white/10" />
      </div>
      <div className="mt-2.5 space-y-1">
        {items.map(([l, v], i) => (
          <div
            key={l}
            className="jt-row-in flex items-center justify-between rounded-lg px-2 py-1 text-[10px] font-semibold text-[#2d2933]"
            style={{ animationDelay: `${0.18 + i * 0.07}s` }}
          >
            <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#bfdbfe]" />{l}</span>
            <span className="tabular-nums font-bold text-[#19171c]">{v}</span>
          </div>
        ))}
      </div>
      <button type="button" className="mt-2 w-full rounded-xl bg-[#19171c] py-2 text-[10px] font-extrabold text-white">
        Pay with Paystack
      </button>
      <div className="mt-auto flex items-center gap-1.5 pt-2">
        <CheckCircle2 size={11} className="shrink-0 text-emerald-600" />
        <span className="truncate text-[9px] font-semibold text-[#2d2933]">Receipt #SM-2841 · ₦40,000 paid · QR</span>
      </div>
    </Frame>
  );
}

function StaffUi() {
  const rows = [
    { ini: 'AO', name: 'Mrs A. Okafor', role: 'Teacher · Sciences',     amount: '₦180,000', state: 'Paid' },
    { ini: 'TB', name: 'Mr T. Bello',   role: 'Driver · Transport',     amount: '₦95,000',  state: 'Paid' },
    { ini: 'KE', name: 'Ms K. Eze',     role: 'Admin · Front office',   amount: '₦150,000', state: 'Pending' },
  ];
  return (
    <Frame>
      <Head title="Staff & payroll" chip="March 2026" />
      <div className="mt-2.5 grid grid-cols-3 gap-1.5">
        <Stat label="Staff" value="24" delay={0.05} />
        <Stat label="Paid" value="22" tone delay={0.1} />
        <Stat label="Payroll" value="₦1.24M" delay={0.15} />
      </div>

      <div className="jt-row-in mt-2 flex items-center gap-1.5 rounded-lg border border-[#e5e4e7] bg-[#fbfbfb] px-2 py-1.5" style={{ animationDelay: '0.2s' }}>
        <Search size={11} className="text-[#97979b]" />
        <span className="truncate text-[9px] font-medium text-[#97979b]">Search staff, role or department…</span>
        <span className="ml-auto shrink-0 rounded-full bg-[#dbeafe] px-1.5 py-0.5 text-[8px] font-bold text-[#2563eb]">All</span>
      </div>

      <div className="mt-2 flex min-h-0 flex-1 flex-col justify-center divide-y divide-[#f2f1f3]">
        {rows.map(({ ini, name, role, amount, state }, i) => (
          <div
            key={name}
            className="jt-row-in flex items-center gap-2 py-1.5"
            style={{ animationDelay: `${0.25 + i * 0.08}s` }}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-[9px] font-black text-[#2563eb]">{ini}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-bold text-[#19171c]">{name}</p>
              <p className="truncate text-[9px] font-medium text-[#6e6e73]">{role}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[10px] font-black tabular-nums text-[#19171c]">{amount}</p>
              <span
                className={`inline-block rounded-full px-1.5 py-0.5 text-[8px] font-bold ${
                  state === 'Paid' ? 'bg-[#dbeafe] text-[#2563eb]' : 'bg-amber-100 text-amber-700'
                }`}
              >
                {state}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-1.5">
        <div className="flex items-center justify-between text-[9px] font-semibold text-[#2d2933]">
          <span>Payroll run · March</span>
          <span className="font-bold text-[#2563eb]">92% paid</span>
        </div>
        <div className="mt-1">
          <Bar pct={92} delay={0.35} />
        </div>
      </div>
    </Frame>
  );
}

function LibraryUi() {
  const books = [
    { title: 'Things Fall Apart',       author: 'Chinua Achebe',   due: 'Due 18 Dec', left: '2 days left', tone: 'from-[#2563eb] to-[#1d4ed8]' },
    { title: 'New School Physics',      author: 'M. W. Anyakoha',  due: 'Due 24 Dec', left: '8 days left', tone: 'from-[#60a5fa] to-[#2563eb]' },
    { title: 'Mathematics for JSS 2',   author: 'J. S. Owoeye',    due: 'Returned 14 Dec', left: 'Returned', tone: 'from-[#bfdbfe] to-[#93c5fd]' },
  ];
  return (
    <Frame>
      <Head title="Library" chip="My books" />

      <div className="jt-row-in mt-2.5 flex items-center gap-2 rounded-lg border border-[#e5e4e7] bg-[#fbfbfb] px-2 py-1.5" style={{ animationDelay: '0.1s' }}>
        <span className="flex h-4 items-end gap-[2px]">
          {[2, 1, 2, 1, 1].map((w, i) => (
            <span key={i} className="block h-full rounded-[1px] bg-[#2d2933]" style={{ width: w }} />
          ))}
        </span>
        <span className="truncate text-[9px] font-medium text-[#97979b]">Scan book barcode to borrow…</span>
        <span className="ml-auto shrink-0 rounded-full bg-[#dbeafe] px-1.5 py-0.5 text-[8px] font-bold text-[#2563eb]">Scan</span>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-1.5">
        <Stat label="Borrowed" value="2" tone delay={0.15} />
        <Stat label="Due soon" value="1" delay={0.2} />
        <Stat label="Fines" value="₦0" delay={0.25} />
      </div>

      <div className="mt-2 flex min-h-0 flex-1 flex-col justify-center divide-y divide-[#f2f1f3]">
        {books.map(({ title, author, due, left, tone }, i) => (
          <div
            key={title}
            className="jt-row-in flex items-center gap-2.5 py-1.5"
            style={{ animationDelay: `${0.25 + i * 0.08}s` }}
          >
            <span className={`relative flex h-10 w-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-gradient-to-br ${tone} text-white`}>
              <span className="absolute inset-y-0 left-0 w-1.5 bg-black/15" />
              <BookOpen size={12} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-bold text-[#19171c]">{title}</p>
              <p className="truncate text-[9px] font-medium text-[#6e6e73]">{author} · {due}</p>
            </div>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[8px] font-bold ${
                left === 'Returned' ? 'bg-[#f2f1f3] text-[#2d2933]' : 'bg-[#dbeafe] text-[#2563eb]'
              }`}
            >
              {left}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-1.5 flex items-center justify-between rounded-lg bg-[#fbfbfb] px-2 py-1.5 text-[9px] font-semibold text-[#2d2933]">
        <span>Return on time</span>
        <span className="font-bold text-[#2563eb]">₦100 / day fine</span>
      </div>
    </Frame>
  );
}

function HostelUi() {
  const beds: { label: string; who: string; name?: string }[] = [
    { label: 'Bed 1', who: 'AO', name: 'Adaeze O.' },
    { label: 'Bed 2', who: '' },
    { label: 'Bed 3', who: 'TB', name: 'Tunde B.' },
    { label: 'Bed 4', who: 'KE', name: 'Kemi E.' },
    { label: 'Bed 5', who: '' },
    { label: 'Bed 6', who: 'MO', name: 'Mide O.' },
  ];
  return (
    <Frame>
      <Head title="Hostel · Room A" chip="4 / 6 beds" />
      <div className="mt-2.5 grid grid-cols-3 gap-1.5">
        <Stat label="Occupied" value="4" tone delay={0.05} />
        <Stat label="Free beds" value="2" delay={0.1} />
        <Stat label="Occupancy" value="67%" delay={0.15} />
      </div>

      <div className="mt-2.5 grid min-h-0 flex-1 grid-cols-3 content-center gap-2">
        {beds.map(({ label, who, name }, i) => (
          <div
            key={label}
            className={`jt-pop flex flex-col items-center justify-center gap-1 rounded-xl border py-2 ${
              who ? 'border-[#bfdbfe] bg-[#eff6ff]' : 'border-dashed border-[#d7d7db] bg-[#fbfbfb]'
            }`}
            style={{ animationDelay: `${0.18 + i * 0.06}s` }}
          >
            <span className="text-[8px] font-bold uppercase tracking-wider text-[#97979b]">{label}</span>
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-[9px] font-black ${
                who ? 'bg-[#2563eb] text-white' : 'bg-white text-[#97979b] ring-1 ring-[#e5e4e7]'
              }`}
            >
              {who || '+'}
            </span>
            <span className={`max-w-full truncate px-1 text-[8px] font-semibold ${who ? 'text-[#1d4ed8]' : 'text-[#97979b]'}`}>
              {who ? name : 'Free'}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-between rounded-lg bg-[#fbfbfb] px-2 py-1.5 text-[9px] font-semibold text-[#2d2933]">
        <span>Warden · Mr Nwosu</span>
        <span className="flex items-center gap-1 font-bold text-[#2563eb]">
          <CheckCircle2 size={10} /> Roll call 07:52 · 4 present
        </span>
      </div>
    </Frame>
  );
}

function CbtUi() {
  const opts = [
    { k: 'A', v: '4' },
    { k: 'B', v: '6' },
    { k: 'C', v: '8' },
    { k: 'D', v: '10' },
  ];
  return (
    <Frame>
      <Head title="CBT Exam · Mathematics" chip="12:45" />
      <div className="mt-2 flex items-center gap-2">
        <span className="shrink-0 text-[9px] font-bold uppercase tracking-wider text-[#97979b]">Question 3 of 20</span>
        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#f2f1f3]">
          <span className="jt-grow jt-grow-from-left block h-full w-[15%] rounded-full bg-[#2563eb]" style={{ animationDelay: '0.15s' }} />
        </span>
      </div>
      <div className="jt-row-in mt-2.5 rounded-xl border border-[#e5e4e7] bg-[#fbfbfb] p-2.5" style={{ animationDelay: '0.12s' }}>
        <span className="inline-block rounded-md bg-[#dbeafe] px-1.5 py-0.5 text-[8px] font-bold text-[#2563eb]">Q3</span>
        <p className="mt-1.5 text-[11px] font-bold leading-5 text-[#19171c]">Solve for x: 2x + 5 = 17</p>
      </div>
      <div className="mt-2 flex min-h-0 flex-1 flex-col justify-center gap-1.5">
        {opts.map(({ k, v }, i) => (
          <div
            key={k}
            className={`jt-row-in flex items-center gap-2 rounded-lg border px-2 py-1.5 text-[10px] font-semibold ${
              i === 1 ? 'border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]' : 'border-[#e5e4e7] bg-white text-[#2d2933]'
            }`}
            style={{ animationDelay: `${0.22 + i * 0.07}s` }}
          >
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[8px] font-black ${
                i === 1 ? 'bg-[#2563eb] text-white' : 'bg-[#f2f1f3] text-[#2d2933]'
              }`}
            >
              {k}
            </span>
            {v}
            {i === 1 && <CheckCircle2 size={11} className="ml-auto text-[#2563eb]" />}
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="rounded-full bg-[#f2f1f3] px-2.5 py-1 text-[9px] font-bold text-[#2d2933]">Flag</span>
        <span className="flex items-center gap-1 rounded-full bg-[#2563eb] px-3 py-1 text-[9px] font-extrabold text-white">
          Next <ArrowRight size={10} />
        </span>
      </div>
    </Frame>
  );
}

function FinanceUi() {
  const bars = [62, 78, 55, 90, 70, 84];
  return (
    <Frame>
      <Head title="Finance report" chip="First Term" />
      <div className="mt-2.5 grid grid-cols-3 gap-1.5">
        <Stat label="Collected" value="₦4.2M" tone delay={0.05} />
        <Stat label="Outstanding" value="₦0.6M" delay={0.1} />
        <Stat label="Expenses" value="₦1.1M" delay={0.15} />
      </div>
      <div className="mt-2.5 flex min-h-0 flex-1 items-end gap-1.5">
        {bars.map((h, i) => (
          <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            {i === 3 && <span className="jt-pop text-[8px] font-bold text-[#2563eb]" style={{ animationDelay: '0.8s' }}>₦0.9M</span>}
            <span
              className={`jt-bar-up w-full rounded-t-md ${i === 3 ? 'bg-[#2563eb]' : 'bg-[#bfdbfe]'}`}
              style={{ height: `${h}%`, animationDelay: `${0.15 + i * 0.07}s` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[8px] font-semibold text-[#97979b]">
        <span>Week 1</span>
        <span>Week 6</span>
      </div>
      <div className="mt-1.5 flex items-center justify-between rounded-lg bg-[#fbfbfb] px-2 py-1.5 text-[9px] font-semibold text-[#2d2933]">
        <span>Target collected</span>
        <span className="font-black text-[#19171c]">87%</span>
      </div>
    </Frame>
  );
}

function TransportUi() {
  return (
    <Frame>
      <Head title="Smart transport" chip="Route A · On route" />
      <div className="relative mt-2.5 min-h-[140px] flex-1 overflow-hidden rounded-xl border border-[#e5e4e7] bg-[#eef4fb]">
        <svg viewBox="0 0 400 140" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <rect width="400" height="140" fill="#eef4fb" />
          <g stroke="#dbe4ef" strokeWidth="7">
            <path d="M-10 36 H410" />
            <path d="M-10 96 H410" />
            <path d="M84 -10 V150" />
            <path d="M232 -10 V150" />
            <path d="M326 -10 V150" />
          </g>
          <g stroke="#ffffff" strokeWidth="1.5">
            <path d="M-10 36 H410" />
            <path d="M-10 96 H410" />
            <path d="M84 -10 V150" />
            <path d="M232 -10 V150" />
            <path d="M326 -10 V150" />
          </g>
          <path
            d="M48 110 C 100 102, 112 66, 166 64 S 244 46, 304 28"
            fill="none"
            stroke="#2563eb"
            strokeWidth="4"
            strokeLinecap="round"
            className="jt-route"
          />
          <circle cx="48" cy="110" r="6" fill="#fff" stroke="#2563eb" strokeWidth="3" />
          <g transform="translate(166 64)">
            <circle r="11" fill="#2563eb" className="jt-ping" />
            <circle r="10" fill="#2563eb" />
            <circle r="4" fill="#fff" />
          </g>
          <circle cx="304" cy="28" r="6" fill="#fff" stroke="#f59e0b" strokeWidth="3" />
        </svg>
        <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold text-[#19171c] shadow-sm">
          Route A · 12 stops
        </span>
        <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold text-[#19171c] shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> ETA 2 min
        </span>
      </div>

      <div className="mt-2 flex items-center justify-between text-[9px] font-semibold text-[#2d2933]">
        <span>Pickup progress</span>
        <span className="font-bold text-[#2563eb]">18 / 22 students</span>
      </div>
      <div className="mt-1">
        <Bar pct={82} delay={0.3} />
      </div>

      <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#e5e4e7] bg-[#fbfbfb] p-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#dbeafe] text-[#2563eb]">
          <Bus size={14} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] font-extrabold text-[#19171c]">Mr T. Bello · Bus LG-123-AA</p>
          <p className="flex items-center gap-1 truncate text-[9px] font-medium text-[#6e6e73]">
            <MapPin size={9} className="shrink-0 text-[#2563eb]" /> Next stop · Hilltop Estate
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[#dbeafe] px-2 py-0.5 text-[9px] font-bold text-[#2563eb]">2 min</span>
      </div>
    </Frame>
  );
}

export function FeatureUi({ id }: { id: string }) {
  switch (id) {
    case 'academic': return <AcademicUi />;
    case 'gps': return <GpsUi />;
    case 'payments': return <PaymentsUi />;
    case 'staff': return <StaffUi />;
    case 'library': return <LibraryUi />;
    case 'hostel': return <HostelUi />;
    case 'cbt': return <CbtUi />;
    case 'finance': return <FinanceUi />;
    case 'transport': return <TransportUi />;
    default: return <AcademicUi />;
  }
}
