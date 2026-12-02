'use client';

/**
 * Christmas decorations for the login page.
 *
 * Rendered as fixed-position overlays at the viewport corners so they
 * always sit on top and are never clipped. pointer-events-none ensures
 * they never block clicks.
 *
 * Responsive: shrinks on mobile so they don't cover the login form —
 * on small screens the top-right decoration drops to the bottom-right
 * instead, keeping both corners of the form area clear.
 */
export function ChristmasDecor() {
  return (
    <>
      {/* Bottom-left — smaller on mobile, semi-transparent */}
      <img
        src="/images/christmas1.svg"
        alt=""
        aria-hidden="true"
        className="fixed bottom-0 left-0 z-[999] pointer-events-none select-none
                   w-[90px] opacity-70
                   sm:w-[130px] sm:opacity-80
                   md:w-[180px]
                   lg:w-[240px] lg:opacity-100"
      />

      {/* Top-right on desktop (edge of the left form panel);
          bottom-right on mobile so the top of the form stays clear */}
      <img
        src="/images/christmas3.gif"
        alt=""
        aria-hidden="true"
        className="fixed z-[999] pointer-events-none select-none
                   bottom-0 right-0 w-[90px] opacity-70
                   sm:w-[130px] sm:opacity-80
                   md:w-[180px]
                   lg:top-0 lg:bottom-auto lg:right-[50%] lg:w-[280px] lg:opacity-100"
        style={{ objectFit: 'contain' }}
      />
    </>
  );
}
