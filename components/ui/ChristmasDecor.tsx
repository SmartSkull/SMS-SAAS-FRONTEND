'use client';

/**
 * Seasonal Christmas decorations for the login page.
 *
 * - christmas1.svg sits at the bottom-left corner
 * - christmas2.svg sits at the top-right corner
 *
 * Both are fixed-position, non-interactive (pointer-events-none) so they
 * never block the login form, and hidden on very small screens where
 * they would crowd the UI.
 */
export function ChristmasDecor() {
  return (
    <>
      {/* Bottom-left decoration */}
      <img
        src="/images/christmas1.svg"
        alt=""
        aria-hidden="true"
        className="fixed bottom-0 left-0 z-20 pointer-events-none select-none
                   w-28 sm:w-36 md:w-44 lg:w-52
                   opacity-80"
      />

      {/* Snowflakes — anchored top-right over the dark panel where the
          pale blue flakes are visible. Covers the right half. */}
      <img
        src="/images/christmas2.svg"
        alt=""
        aria-hidden="true"
        className="hidden lg:block fixed top-0 right-0 h-screen w-1/2 z-20
                   pointer-events-none select-none"
      />
    </>
  );
}
