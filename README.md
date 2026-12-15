# solid-phosphor-icons

[Phosphor Icons](https://phosphoricons.com) for [SolidJS](https://www.solidjs.com) 2: 1,512 icons in six weights, generated from [`@phosphor-icons/core`](https://github.com/phosphor-icons/core).

- **Import what you use.** `import { HorseIcon } from "solid-phosphor-icons"`, and a build contains only the icons you imported.
- **A fast dev server.** A small Vite plugin, or one import path per icon, keeps the dev server from loading all 1,512.
- **The API of [`@phosphor-icons/react`](https://github.com/phosphor-icons/react).** `weight`, `size`, `color`, `mirrored`, `alt`, and an `IconContext` for defaults.
- **Reactive.** Changing a prop updates the same `<svg>`.
- **Works on the server.** The package ships JSX source for the `solid` export condition, so your app's Solid compiler builds it for the client or for server rendering.

This is a community port. It is not made by, or affiliated with, the Phosphor Icons team.

## Install

```bash
pnpm add solid-phosphor-icons
```

It needs `solid-js` and `@solidjs/web` 2.0 or later. Solid 1 is not supported.

## Usage

The name of each component is the icon's name on [phosphoricons.com](https://phosphoricons.com) in PascalCase, with `Icon` at the end.

```tsx
import { ArrowRightIcon, HeartIcon, HorseIcon } from "solid-phosphor-icons";

function App() {
  return (
    <>
      <HorseIcon />
      <HeartIcon size={32} color="hotpink" weight="fill" />
      <ArrowRightIcon weight="bold" class="inline" aria-hidden="true" />
    </>
  );
}
```

A production build includes only the icons you import.

### Keeping the dev server fast

Vite's dev server serves Solid packages unbundled, so that Solid's compiler can build them for your app. The import above therefore makes the browser request every icon while you develop: about 1,500 requests, 21 MB of JavaScript and roughly a second on each full page load, measured on a page with two icons. Either of these avoids it.

**The Vite plugin.** It rewrites the import above into one import per icon, so the dev server loads only the icons a file uses. Put it before Solid's plugin:

```ts
// vite.config.ts
import solid from "@solidjs/vite-plugin";
import phosphorIcons from "solid-phosphor-icons/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [phosphorIcons(), solid()],
});
```

It rewrites named imports and re-exports, in your code and in the packages you use. `import * as icons from "solid-phosphor-icons"` and `import("solid-phosphor-icons")` ask for everything, so they are left as they are.

**One path per icon.** No plugin needed. The path is the icon's name:

```tsx
import { HeartIcon } from "solid-phosphor-icons/icons/heart";
import { HorseIcon } from "solid-phosphor-icons/icons/horse";
import { IconContext } from "solid-phosphor-icons/lib";
```

`solid-phosphor-icons/lib` has everything that is not an icon: `IconBase`, `IconContext` and the types.

### Props

| Prop       | Type                                                              | Default        |                                                                 |
| ---------- | ----------------------------------------------------------------- | -------------- | --------------------------------------------------------------- |
| `weight`   | `"thin" \| "light" \| "regular" \| "bold" \| "fill" \| "duotone"` | `"regular"`    | The style of the icon.                                          |
| `size`     | `number \| string`                                                | `"1em"`        | Width and height: a number of pixels or a CSS length.           |
| `color`    | `string`                                                          | `currentColor` | Any CSS color.                                                  |
| `mirrored` | `boolean`                                                         | `false`        | Flips the icon horizontally, for right-to-left layouts.         |
| `alt`      | `string`                                                          |                | An accessible name, rendered as a `<title>` inside the `<svg>`. |

Every other prop is passed to the `<svg>`: `class`, `style`, `ref`, `aria-*`, `data-*`, event handlers, and any SVG attribute. An attribute you pass wins over what the icon sets, so `<HorseIcon size={32} width={48} />` is 48 wide and 32 tall.

Children are rendered inside the `<svg>`, before the icon's paths.

### Defaults for many icons

`IconContext` sets the defaults for every icon below it. A prop on an icon wins over the context, and anything the context leaves out keeps its usual default.

```tsx
import { IconContext } from "solid-phosphor-icons";

<IconContext value={{ size: 20, weight: "bold", "aria-hidden": "true" }}>
  <App />
</IconContext>;
```

The value can hold any icon prop, including `<svg>` attributes.

As with any Solid context, a plain object is read once. To change the defaults later, pass a store:

```tsx
import { createStore } from "solid-js";

const [defaults, setDefaults] = createStore<IconProps>({ weight: "regular" });

<IconContext value={defaults}>
  <App />
</IconContext>;

setDefaults((draft) => {
  draft.weight = "bold";
});
```

### Typing a prop that takes an icon

```tsx
import type { Icon, IconProps, IconWeight } from "solid-phosphor-icons";

function NavLink(props: { href: string; label: string; icon: Icon }) {
  return (
    <a href={props.href}>
      <props.icon size={20} /> {props.label}
    </a>
  );
}
```

`PhosphorIcon` is the same type as `Icon`, for code that already has an `Icon` of its own.

### An icon of your own

`IconBase` is the `<svg>` every icon renders. Give it one function per weight, each returning the paths on a 256 by 256 grid.

```tsx
import { IconBase } from "solid-phosphor-icons";
import type { Icon, IconWeights } from "solid-phosphor-icons";

const square = () => <path d="M40,40H216V216H40Z" />;
const weights: IconWeights = {
  thin: square,
  light: square,
  regular: square,
  bold: square,
  fill: square,
  duotone: square,
};

export const SquareIcon: Icon = (props) => <IconBase {...props} weights={weights} />;
```

## Renamed icons

Phosphor has renamed 18 icons. The old names still work and are marked deprecated: `ActivityIcon` is `PulseIcon`, and `solid-phosphor-icons/icons/activity` exists too. The list is under `aliases` in [icons.json](icons.json).

## Differences from `@phosphor-icons/react`

- There is no separate `/ssr` entry: the same imports work on the server.
- The per-icon path is `solid-phosphor-icons/icons/horse`, not `dist/csr/Horse`.
- Only the `HorseIcon` names exist. The bare `Horse` names, which React has deprecated, do not.
- It is Solid: `class` instead of `className`, and `<IconContext value={...}>` as the provider.
- `mirrored={false}` on an icon overrides `mirrored: true` from the context. In React the context wins.
- A context value that leaves out `size` still gives `1em` icons.

## Development

The repository uses [Vite+](https://viteplus.dev) (`vp`) and pnpm.

```bash
vp install
```

```bash
vp run ready
```

`vp run ready` is what CI runs: it generates the icons, builds the package, checks formatting, lint and types, and runs the tests.

| Command            |                                                                          |
| ------------------ | ------------------------------------------------------------------------ |
| `vp run generate`  | Writes `src/icons/`, `src/all.ts` and `icons.json` from core.            |
| `vp run build`     | Generates, then builds `dist/`.                                          |
| `vp test`          | Tests the base component, the plugin and a sample of icons.              |
| `vp run demo#test` | Checks, against the built package, that an app loads only its icons.     |
| `vp run dev`       | Runs the demo app.                                                       |
| `vp check`         | Format, lint and type checks. Run `vp run build` first on a fresh clone. |

`src/icons/` and `src/all.ts` are generated and not committed. The generator, [scripts/generate.ts](scripts/generate.ts), is plain Node with no dependencies beyond `@phosphor-icons/core`.

### What is published

`dist/` has three builds of the same modules. The entries are the root (everything), `lib` (everything but the icons), `icons/<name>` (one icon) and `vite` (the plugin).

| Directory      | Export condition | Contents                                                        |
| -------------- | ---------------- | --------------------------------------------------------------- |
| `dist/source/` | `solid`          | JSX, compiled by the app's own Solid compiler.                  |
| `dist/esm/`    | `default`        | Compiled for the browser, for tools without the Solid compiler. |
| `dist/types/`  | `types`          | Declarations. Each icon's has a preview for editors.            |

### Updating Phosphor

`@phosphor-icons/core` is pinned in `pnpm-workspace.yaml`. To move to a new release:

1. Change the version of `@phosphor-icons/core` in the catalog and run `vp install`.
2. Run `vp run generate`. It rewrites [icons.json](icons.json), so the diff shows which icons were added, removed or renamed.
3. Run `vp run ready`, then commit `pnpm-workspace.yaml`, `pnpm-lock.yaml` and `icons.json`.

CI fails while `icons.json` does not match the installed core. The generator stops with an error if a new release contains anything other than `<path>` elements on the usual 256 by 256 grid.

## License

MIT. See [LICENSE](LICENSE).

The icons are © [Phosphor Icons](https://github.com/phosphor-icons), also under the MIT License.
