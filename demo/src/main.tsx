import { render } from "@solidjs/web";
import { createStore, For } from "solid-js";
import { IconContext } from "solid-phosphor-icons";
import type { Icon, IconWeight } from "solid-phosphor-icons";
// One import per icon: the dev server loads these six modules and no others.
import { ArrowRightIcon } from "solid-phosphor-icons/icons/arrow-right";
import { CubeIcon } from "solid-phosphor-icons/icons/cube";
import { GearIcon } from "solid-phosphor-icons/icons/gear";
import { HeartIcon } from "solid-phosphor-icons/icons/heart";
import { HorseIcon } from "solid-phosphor-icons/icons/horse";
import { SmileyIcon } from "solid-phosphor-icons/icons/smiley";

import "./style.css";

const WEIGHTS: IconWeight[] = ["thin", "light", "regular", "bold", "fill", "duotone"];
const ICONS: [string, Icon][] = [
  ["smiley", SmileyIcon],
  ["heart", HeartIcon],
  ["horse", HorseIcon],
  ["cube", CubeIcon],
  ["gear", GearIcon],
  ["arrow-right", ArrowRightIcon],
];

function App() {
  // A store, so the icons below the context follow the controls. A plain
  // object would be read once.
  const [defaults, setDefaults] = createStore({
    weight: "regular" as IconWeight,
    size: 48,
    color: "#0f9d8a",
    mirrored: false,
  });

  return (
    <main>
      <h1>solid-phosphor-icons</h1>

      <form onSubmit={(event) => event.preventDefault()}>
        <label>
          Weight
          <select
            value={defaults.weight}
            onChange={(event) => {
              const weight = event.currentTarget.value as IconWeight;
              setDefaults((draft) => {
                draft.weight = weight;
              });
            }}
          >
            <For each={WEIGHTS}>{(name) => <option value={name}>{name}</option>}</For>
          </select>
        </label>
        <label>
          Size {defaults.size}px
          <input
            type="range"
            min="16"
            max="96"
            value={defaults.size}
            onInput={(event) => {
              const size = Number(event.currentTarget.value);
              setDefaults((draft) => {
                draft.size = size;
              });
            }}
          />
        </label>
        <label>
          Color
          <input
            type="color"
            value={defaults.color}
            onInput={(event) => {
              const color = event.currentTarget.value;
              setDefaults((draft) => {
                draft.color = color;
              });
            }}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={defaults.mirrored}
            onChange={(event) => {
              const mirrored = event.currentTarget.checked;
              setDefaults((draft) => {
                draft.mirrored = mirrored;
              });
            }}
          />
          Mirrored
        </label>
      </form>

      <h2>Defaults from IconContext</h2>
      <IconContext value={defaults}>
        <ul>
          <For each={ICONS}>
            {([name, Component]) => (
              <li>
                <Component alt={name} />
                <code>{name}</code>
              </li>
            )}
          </For>
        </ul>
      </IconContext>

      <h2>Props on one icon</h2>
      <ul>
        <For each={WEIGHTS}>
          {(name) => (
            <li>
              <HeartIcon weight={name} size={48} color="#c2410c" />
              <code>{name}</code>
            </li>
          )}
        </For>
      </ul>
    </main>
  );
}

render(() => <App />, document.getElementById("root")!);
