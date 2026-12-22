'use client';
import { useEffect, useState } from 'react';
import { FeatureUi } from './FeatureUiMocks';

const LINEUP = [
  { n: '01', name: 'Academic management', ui: 'academic',  caption: 'Results, CBT exams, assignments and timetables in one place.' },
  { n: '02', name: 'Live GPS tracking',    ui: 'gps',       caption: 'Follow every school bus in real time and get pickup alerts.' },
  { n: '03', name: 'Online fee payments',  ui: 'payments',  caption: 'Paystack checkout with instant QR-code receipts.' },
  { n: '04', name: 'Staff & payroll',      ui: 'staff',     caption: 'Attendance, leave, salaries and performance in one dashboard.' },
  { n: '05', name: 'Library system',       ui: 'library',   caption: 'Barcode borrowing, fines and a complete book record.' },
  { n: '06', name: 'Hostel management',    ui: 'hostel',    caption: 'Beds, rooms and boarding attendance — all tracked.' },
  { n: '07', name: 'CBT exams',            ui: 'cbt',       caption: 'Timed online tests with instant scores for every student.' },
  { n: '08', name: 'Finance reports',      ui: 'finance',   caption: 'Income, expenses, debts and term-by-term summaries.' },
  { n: '09', name: 'Smart transport',      ui: 'transport', caption: 'Routes, drivers and trip logs from start to drop-off.' },
];

export function FeatureLineup() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || LINEUP.length < 2) return;
    const id = setInterval(() => setIndex(i => (i + 1) % LINEUP.length), 3400);
    return () => clearInterval(id);
  }, [paused]);

  const item = LINEUP[index];
  // Cycle through four reveal patterns: the photo and name plate come from
  // opposite directions, and every other slide flips the layout sides too.
  const PATTERNS = [
    { photo: 'jt-from-left',   text: 'jt-from-right',  flip: false },
    { photo: 'jt-from-right',  text: 'jt-from-left',   flip: true },
    { photo: 'jt-from-top',    text: 'jt-from-bottom', flip: false },
    { photo: 'jt-from-bottom', text: 'jt-from-top',    flip: true },
  ];
  const pat = PATTERNS[index % PATTERNS.length];

  return (
    <div
      className="mt-16 md:mt-20 text-left"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative overflow-hidden rounded-[2rem] bg-[#19171c]">
        <div className="grid md:grid-cols-2">
          {/* Portal UI preview slides in */}
          <div
            key={`ui-${index}`}
            className={`${pat.photo} ${pat.flip ? 'md:order-2' : ''} relative md:h-[460px] overflow-hidden bg-[#f2f1f3] p-3 md:p-5`}
          >
            <FeatureUi id={item.ui} />
          </div>

          {/* Name plate */}
          <div className={`relative flex flex-col justify-center overflow-hidden px-7 py-10 sm:px-10 md:px-12 md:py-14 ${pat.flip ? 'md:order-1' : ''}`}>
            <span
              key={`no-${index}`}
              aria-hidden
              className={`${pat.text} pointer-events-none absolute right-6 top-6 text-[clamp(5rem,10vw,8rem)] font-black leading-none tracking-[-0.04em] text-white/[0.06] select-none`}
            >
              {item.n}
            </span>

            <span
              key={`tag-${index}`}
              className={`${pat.text} text-[12px] font-bold uppercase tracking-[0.2em] text-[#bfdbfe]`}
            >
              Smart Campus feature
            </span>
            <h3
              key={`name-${index}`}
              className={`${pat.text} mt-4 text-[clamp(2rem,4.4vw,3.6rem)] font-black uppercase leading-[0.95] tracking-[-0.03em] text-white`}
              style={{ animationDelay: '0.08s' }}
            >
              {item.name}
            </h3>
            <p
              key={`desc-${index}`}
              className={`${pat.text} mt-5 max-w-sm text-[15px] leading-6 font-medium text-white/75`}
              style={{ animationDelay: '0.16s' }}
            >
              {item.caption}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
