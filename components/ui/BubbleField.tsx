'use client';
import { useEffect, useState } from 'react';

/* ──────────────────────────────────────────────────────────────
   KNOWLEDGE BUBBLES
   Float from the bottom to the top of the right panel carrying
   educational facts across different school subjects.
────────────────────────────────────────────────────────────── */
const FACTS = [
  '1 + 1 = 2',
  'A noun is a name of a person, place or thing',
  'CO₂ is Carbon Dioxide',
  'Water boils at 100°C',
  'The Earth orbits the Sun',
  'Photosynthesis makes food for plants',
  'H₂O is the formula for water',
  'Africa has 54 countries',
  'The speed of light is 3×10⁸ m/s',
  'Shakespeare wrote Hamlet',
  'Gravity pulls objects downward',
  'DNA carries genetic information',
  'Nigeria gained independence in 1960',
  'The heart pumps blood around the body',
  '2 × 2 = 4',
  'An adjective describes a noun',
  'The Amazon is the world\'s largest rainforest',
  'Sound travels at 343 m/s in air',
  'Chlorophyll gives leaves their green colour',
  'A verb is an action word',
  '3² = 9',
  'Mammals are warm-blooded',
  'The Sahara is the largest hot desert',
  'Osmosis is movement of water across a membrane',
  'A triangle has 3 sides',
  'NaCl is table salt',
  'Romeo and Juliet is a tragedy',
  'Mitosis produces identical cells',
  'The Pacific Ocean is the largest ocean',
  'π ≈ 3.14159',
  'Light travels faster than sound',
  'A polygon has straight sides',
  'Prokaryotes have no nucleus',
  'An ecosystem includes living and non-living things',
  'Alliteration repeats initial consonant sounds',
];

interface Bubble {
  id: number;
  text: string;
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  borderRadius: string;
}

/** Generate an organic blob border-radius like "60% 40% 70% 30% / 50% 60% 40% 70%" */
function blobRadius(seed: number): string {
  const r = (base: number, range: number) => base + (seed * 17 + range) % range;
  const a = r(40, 40), b = 100 - a;
  const c = r(35, 45), d = 100 - c;
  const e = r(30, 50), f = 100 - e;
  const g = r(45, 40), h = 100 - g;
  return `${a}% ${b}% ${c}% ${d}% / ${e}% ${f}% ${g}% ${h}%`;
}

export function BubbleField({ variant = 'dark', primaryColor }: { variant?: 'dark' | 'light'; primaryColor?: string }) {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);

  useEffect(() => {
    // Start with just 5 bubbles, staggered so they're already mid-flight
    const initial: Bubble[] = Array.from({ length: 2 }, (_, i) => ({
      id: i,
      text: FACTS[(i * 6) % FACTS.length],
      left: 15 + i * 55,
      size: 90 + (i % 3) * 25,
      duration: 16 + i * 3,
      delay: -(4 + i * 3),
      opacity: 0.55 + (i % 3) * 0.10,
      borderRadius: blobRadius(i),
    }));
    setBubbles(initial);

    // Add one new bubble every 7 seconds
    let counter = 5;
    const interval = setInterval(() => {
      setBubbles(prev => {
        const fact = FACTS[counter % FACTS.length];
        counter++;
        const size = 80 + Math.floor(Math.random() * 60); // 80–140px
        // Keep bubble fully inside: max left = 100 - size/containerWidth*100
        // Approximate container as 50vw → size/(.5vw). Simpler: clamp to 75%
        const maxLeft = Math.max(5, 78 - Math.round((size / 600) * 100));
        const left = 5 + Math.floor(Math.random() * maxLeft);
        const next = [
          ...prev,
          {
            id: counter,
            text: fact,
            left,
            size,
            duration: 15 + Math.floor(Math.random() * 10),
            delay: 0,
            opacity: 0.50 + Math.random() * 0.25,
            borderRadius: blobRadius(counter),
          },
        ];
        return next.slice(-8); // never more than 8 at once
      });
    }, 7000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <style>{`
        @keyframes bubbleRise {
          0%   { transform: translateY(0) scale(1) rotate(0deg);    opacity: var(--op); }
          12%  { opacity: calc(var(--op) * 1.3); }
          50%  { transform: translateY(-52vh) scale(0.95) rotate(8deg); }
          80%  { opacity: var(--op); }
          100% { transform: translateY(-105vh) scale(0.8) rotate(15deg); opacity: 0; }
        }
      `}</style>
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
        {bubbles.map(b => (
          <div
            key={b.id}
            className="absolute bottom-0 flex items-center justify-center text-center"
            style={{
              left: `${b.left}%`,
              width:  b.size,
              height: b.size,
              borderRadius: b.borderRadius,
              '--op': b.opacity,
              background: variant === 'light'
                ? 'rgba(37, 99, 235, 0.12)'
                : 'radial-gradient(circle at 35% 35%, rgba(255,255,255,0.20), rgba(255,255,255,0.05))',
              border: variant === 'light'
                ? '1.5px solid rgba(37, 99, 235, 0.35)'
                : '1px solid rgba(255,255,255,0.18)',
              backdropFilter: 'blur(1px)',
              animation: `bubbleRise ${b.duration}s linear ${b.delay}s both`,
              padding: '10px',
            } as React.CSSProperties}
          >
            <span
              className="font-bold leading-tight select-none"
              style={{
                fontSize: b.size < 90 ? '10px' : b.size < 120 ? '11px' : '12px',
                color: variant === 'light'
                  ? 'rgba(30, 64, 175, 0.90)'
                  : 'rgba(255,255,255,0.82)',
                textShadow: variant === 'light' ? 'none' : '0 1px 3px rgba(0,0,0,0.4)',
              }}
            >
              {b.text}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
