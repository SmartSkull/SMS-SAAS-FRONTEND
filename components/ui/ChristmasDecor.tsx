'use client';

/**
 * Christmas decorations for the login page.
 * Rendered as absolutely positioned images inside the left (white) panel.
 * The parent container must have position:relative.
 *
 * christmas1.svg — bottom-left corner (snowman scene)
 * christmas2.svg — top-right corner of the left panel (Christmas scene)
 *
 * Both SVGs have a large viewBox with content centred, so they need a big
 * rendered box. z-5 sits above the white background, below the z-10 form.
 */
export function ChristmasDecor() {
  return (
    <>
      {/* Bottom-left */}
      <img
        src="/images/christmas1.svg"
        alt=""
        aria-hidden="true"
        className="absolute bottom-0 left-0 z-[5] pointer-events-none select-none"
        style={{ width: 260, height: 260 }}
      />

      {/* Top-right of the left panel */}
      <img
        src="/images/christmas2.svg"
        alt=""
        aria-hidden="true"
        className="absolute -top-2 -right-2 z-[5] pointer-events-none select-none"
        style={{ width: 320, height: 320 }}
      />
    </>
  );
}
