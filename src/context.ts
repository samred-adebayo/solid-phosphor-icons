import { createContext } from "solid-js";

import type { IconProps } from "./types.js";

/**
 * Defaults for every icon below the provider. Any icon prop can be set here,
 * including `<svg>` attributes; a prop on the icon itself wins.
 *
 * ```tsx
 * <IconContext value={{ size: 32, weight: "bold" }}>
 *   <App />
 * </IconContext>
 * ```
 *
 * The value is read as Solid reads any context value: a plain object is fixed,
 * a store (or an object with getters) keeps the icons up to date.
 */
export const IconContext = createContext<IconProps>({});
