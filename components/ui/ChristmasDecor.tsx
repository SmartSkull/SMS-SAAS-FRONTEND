'use client';

/**
 * Christmas decorations for the login page.
 *
 * Rendered as fixed-position overlays at the viewport corners so they
 * always sit on top of everything and are never clipped by any panel.
 * pointer-events-none ensures they never block clicks on the form.
 *
 * christmas1.svg — bottom-left corner
 * christmas2.svg — top-right corner (of the left half on desktop,
 *                  top-right of viewport on mobile)
 */
export function ChristmasDecor() {
  return (
    <>
      {/* Bottom-left */}
      <img
        src="/images/christmas1.svg"
        alt=""
        aria-hidden="true"
        style={{ width: 260, height: 260 }}
        className="fixed bottom-0 left-0 z-[999] pointer-events-none select-none"
      />

      {/* Top-right — on desktop sits at the edge of the left form panel */}
      <img
        src="/images/christmas3.gif"
        alt=""
        aria-hidden="true"
        className="fixed top-0 z-[999] pointer-events-none select-none
                   right-0 lg:right-[50%]"
        style={{ width: 300, height: 300, objectFit: 'contain' }}
      />
    </>
  );
}
