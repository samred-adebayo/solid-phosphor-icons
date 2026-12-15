import { render } from "@solidjs/web";
import { createSignal, For } from "solid-js";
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
  const [weight, setWeight] = createSignal<IconWeight>("regular");
  const [size, setSize] = createSignal(48);
  const [color, setColor] = createSignal("#3c402b");
  const [mirrored, setMirrored] = createSignal(false);

  return (
    <main>
      <h1>solid-phosphor-icons</h1>

      <form onSubmit={(event) => event.preventDefault()}>
        <label>
          Weight
          <select
            value={weight()}
            onChange={(event) => setWeight(event.currentTarget.value as IconWeight)}
          >
            <For each={WEIGHTS}>{(name) => <option value={name}>{name}</option>}</For>
          </select>
        </label>
        <label>
          Size {size()}px
          <input
            type="range"
            min="16"
            max="96"
            value={size()}
            onInput={(event) => setSize(Number(event.currentTarget.value))}
          />
        </label>
        <label>
          Color
          <input
            type="color"
            value={color()}
            onInput={(event) => setColor(event.currentTarget.value)}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={mirrored()}
            onChange={(event) => setMirrored(event.currentTarget.checked)}
          />
          Mirrored
        </label>
      </form>

      <h2>Defaults from IconContext</h2>
      <IconContext value={{ weight: weight(), size: size(), color: color(), mirrored: mirrored() }}>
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
