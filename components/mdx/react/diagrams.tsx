import type { ReactNode } from 'react';

interface DiagramProps {
  name: string;
  alt: string;
  height: number;
  width: number;
  children: ReactNode; // Caption
  captionPosition?: 'top' | 'bottom' | null;
}

/**
 * Diagram - Displays an image diagram with a caption
 * Images are referenced from react.dev directly
 */
export function Diagram({
  name,
  alt,
  height,
  width,
  children,
  captionPosition = 'bottom',
}: DiagramProps) {
  // Reference react.dev images directly
  // React docs have both light and dark versions
  const lightSrc = `https://react.dev/images/docs/diagrams/${name}.png`;
  const darkSrc = `https://react.dev/images/docs/diagrams/${name}.dark.png`;

  return (
    <figure className="my-8 flex flex-col items-center">
      {captionPosition === 'top' && children && (
        <Caption>{children}</Caption>
      )}
      {/* Dark mode image */}
      <picture>
        <source srcSet={darkSrc} media="(prefers-color-scheme: dark)" />
        <img
          src={lightSrc}
          alt={alt}
          width={width}
          height={height}
          className="max-w-full h-auto"
          loading="lazy"
        />
      </picture>
      {(captionPosition === 'bottom' || !captionPosition) && children && (
        <Caption>{children}</Caption>
      )}
    </figure>
  );
}

function Caption({ children }: { children: ReactNode }) {
  return (
    <figcaption className="text-sm text-fd-muted-foreground text-center mt-4 max-w-lg px-4">
      {children}
    </figcaption>
  );
}

/**
 * DiagramGroup - Container for multiple diagrams displayed side-by-side
 */
export function DiagramGroup({ children }: { children: ReactNode }) {
  return (
    <div className="my-8 flex flex-col sm:flex-row gap-8 justify-center items-start">
      {children}
    </div>
  );
}

interface IllustrationProps {
  src?: string;
  alt: string;
  caption?: string;
}

/**
 * Illustration - Single illustration image
 */
export function Illustration({ src, alt, caption }: IllustrationProps) {
  if (!src) return null;

  return (
    <figure className="my-8 flex flex-col items-center">
      <img
        src={src}
        alt={alt}
        className="max-w-full h-auto rounded-lg"
        loading="lazy"
      />
      {caption && (
        <figcaption className="text-sm text-fd-muted-foreground text-center mt-4">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * IllustrationBlock - Container for multiple illustrations in a grid
 */
export function IllustrationBlock({ children }: { children: ReactNode }) {
  return (
    <div className="my-8 grid grid-cols-1 md:grid-cols-2 gap-8">
      {children}
    </div>
  );
}



