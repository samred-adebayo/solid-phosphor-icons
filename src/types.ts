import type { JSX } from "@solidjs/web";

/** The six Phosphor weights. */
export type IconWeight = "thin" | "light" | "regular" | "bold" | "fill" | "duotone";

/**
 * Props of every icon: the Phosphor props plus any `<svg>` attribute.
 * Mirrors `IconProps` of `@phosphor-icons/react`.
 */
export interface IconProps extends Omit<JSX.SvgSVGAttributes<SVGSVGElement>, "color"> {
  /** Accessible name, rendered as a `<title>` inside the `<svg>`. */
  alt?: string;
  /** Any CSS color. Default `currentColor`. */
  color?: string;
  /** Width and height: a number of pixels or a CSS length. Default `1em`. */
  size?: string | number;
  /** Default `regular`. */
  weight?: IconWeight;
  /** Flip the icon horizontally, for right-to-left layouts. */
  mirrored?: boolean;
}

/** An icon component. Use it to type a prop that takes any Phosphor icon. */
export type Icon = (props: IconProps) => JSX.Element;

/** Alias of {@link Icon}, for code that already has an `Icon` of its own. */
export type PhosphorIcon = Icon;

/** The paths of one icon in each weight. */
export type IconWeights = Readonly<Record<IconWeight, () => JSX.Element>>;

/** Props of {@link IconBase}: the icon props plus the paths to draw. */
export interface IconBaseProps extends IconProps {
  weights: IconWeights;
}
