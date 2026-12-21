import { AUTH_ILLUSTRATION_SVG } from './authIllustrationSvg';

/**
 * Animated artwork in the bottom-right corner of the coloured auth panels.
 * Inlined rather than loaded via <img>: the artwork is SMIL-animated, and SMIL
 * does not reliably run when an SVG is loaded as an image, so it would sit frozen.
 */
export function AuthIllustration() {
  return (
    <span
      className="pointer-events-none absolute bottom-5 right-5 z-10 block h-[260px] w-[300px]"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: AUTH_ILLUSTRATION_SVG }}
    />
  );
}

export default AuthIllustration;
