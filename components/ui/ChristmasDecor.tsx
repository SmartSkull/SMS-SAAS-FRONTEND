'use client';

/**
 * Christmas decorations for the login page.
 * Rendered as absolutely positioned images inside the left (white) panel.
 * The parent container must have position:relative.
 *
 * christmas1.svg — bottom-left corner
 * christmas2.svg — top-right corner of the left panel
 */
export function ChristmasDecor() {
  return (
    <>
      {/* Bottom-left */}
      <img
        src="/images/christmas1.svg"
        alt=""
        aria-hidden="true"
        className="absolute bottom-0 left-0 pointer-events-none select-none z-10"
        style={{ width: 180, height: 180 }}
      />

      {/* Top-right of the left panel */}
      <img
        src="/images/christmas2.svg"
        alt=""
        aria-hidden="true"
        className="absolute top-0 right-0 pointer-events-none select-none z-10"
        style={{ width: 180, height: 180 }}
      />
    </>
  );
}
