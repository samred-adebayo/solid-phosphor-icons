import type { JSX } from "@solidjs/web";
import { omit, Show, useContext } from "solid-js";

import { IconContext } from "./context.js";
import type { IconBaseProps } from "./types.js";

// `transform` on the root `<svg>` is valid SVG 2 and is what @phosphor-icons/react
// sets, but Solid's `<svg>` attribute types do not list it.
const mirror = (mirrored: boolean | undefined) =>
  ({ transform: mirrored ? "scale(-1, 1)" : undefined }) as JSX.SvgSVGAttributes<SVGSVGElement>;

/**
 * The `<svg>` every icon renders. Use it to build an icon of your own:
 * pass `weights`, one function per weight that returns the paths.
 */
export function IconBase(props: IconBaseProps): JSX.Element {
  const context = useContext(IconContext);
  const contextAttributes = omit(context, "alt", "color", "size", "weight", "mirrored", "children");
  const attributes = omit(
    props,
    "alt",
    "color",
    "size",
    "weight",
    "mirrored",
    "children",
    "weights",
  );

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={props.size ?? context.size ?? "1em"}
      height={props.size ?? context.size ?? "1em"}
      fill={props.color ?? context.color ?? "currentColor"}
      viewBox="0 0 256 256"
      {...mirror(props.mirrored ?? context.mirrored)}
      {...contextAttributes}
      {...attributes}
    >
      <Show when={props.alt ?? context.alt}>{(alt) => <title>{alt()}</title>}</Show>
      {props.children}
      {props.weights[props.weight ?? context.weight ?? "regular"]()}
    </svg>
  );
}
