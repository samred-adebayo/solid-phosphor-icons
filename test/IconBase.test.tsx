import { render } from "@solidjs/testing-library";
import { createSignal, createStore, flush } from "solid-js";
import { describe, expect, test } from "vite-plus/test";

import { IconBase, IconContext } from "../src/index.js";
import type { IconProps, IconWeight, IconWeights } from "../src/index.js";
import { AcornIcon } from "../src/icons/acorn.jsx";
import { corePaths, renderedPaths } from "./core.js";

const SVG_NS = "http://www.w3.org/2000/svg";

function svgOf(container: HTMLElement): SVGSVGElement {
  const svg = container.querySelector("svg");
  if (!svg) throw new Error("no <svg> rendered");
  return svg;
}

describe("defaults", () => {
  test("renders a 1em, currentColor, regular-weight svg", () => {
    const { container } = render(() => <AcornIcon />);
    const svg = svgOf(container);
    expect(svg.namespaceURI).toBe(SVG_NS);
    expect(svg).toHaveAttribute("xmlns", SVG_NS);
    expect(svg).toHaveAttribute("viewBox", "0 0 256 256");
    expect(svg).toHaveAttribute("width", "1em");
    expect(svg).toHaveAttribute("height", "1em");
    expect(svg).toHaveAttribute("fill", "currentColor");
    expect(svg).not.toHaveAttribute("transform");
    expect(svg.querySelector("title")).toBeNull();
    expect(renderedPaths(svg)).toEqual(corePaths("acorn", "regular"));
    expect(svg.querySelector("path")?.namespaceURI).toBe(SVG_NS);
  });
});

describe("props", () => {
  test("size sets width and height", () => {
    const { container } = render(() => <AcornIcon size={32} />);
    expect(svgOf(container)).toHaveAttribute("width", "32");
    expect(svgOf(container)).toHaveAttribute("height", "32");
  });

  test("size accepts a CSS length", () => {
    const { container } = render(() => <AcornIcon size="2rem" />);
    expect(svgOf(container)).toHaveAttribute("width", "2rem");
  });

  test("color sets fill", () => {
    const { container } = render(() => <AcornIcon color="hotpink" />);
    expect(svgOf(container)).toHaveAttribute("fill", "hotpink");
  });

  test("mirrored flips the icon", () => {
    const { container } = render(() => <AcornIcon mirrored />);
    expect(svgOf(container)).toHaveAttribute("transform", "scale(-1, 1)");
  });

  test("alt renders a title", () => {
    const { container } = render(() => <AcornIcon alt="An acorn" />);
    expect(svgOf(container).querySelector("title")).toHaveTextContent("An acorn");
  });

  test("svg attributes, handlers and ref reach the svg", () => {
    let clicks = 0;
    let ref: SVGSVGElement | undefined;
    const { container } = render(() => (
      <AcornIcon
        class="icon"
        aria-hidden="true"
        data-testid="acorn"
        onClick={() => (clicks += 1)}
        ref={(element) => (ref = element)}
      />
    ));
    const svg = svgOf(container);
    expect(svg).toHaveAttribute("class", "icon");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("data-testid", "acorn");
    svg.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(clicks).toBe(1);
    expect(ref).toBe(svg);
  });

  test("an svg attribute overrides what the icon sets", () => {
    const { container } = render(() => <AcornIcon size={32} width={48} fill="none" />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute("width", "48");
    expect(svg).toHaveAttribute("height", "32");
    expect(svg).toHaveAttribute("fill", "none");
  });

  test("children are rendered inside the svg", () => {
    const { container } = render(() => (
      <AcornIcon>
        <circle cx="128" cy="128" r="8" />
      </AcornIcon>
    ));
    expect(svgOf(container).querySelector("circle")).not.toBeNull();
  });

  test("Phosphor props do not leak onto the svg as attributes", () => {
    // A wrapper that spreads its props is the usual way an app uses an icon.
    const Wrapper = (props: IconProps) => <AcornIcon {...props} />;
    const { container } = render(() => (
      <Wrapper size={20} weight="bold" color="red" mirrored alt="Acorn" class="x" />
    ));
    const svg = svgOf(container);
    for (const name of ["size", "weight", "color", "mirrored", "alt", "weights", "children"]) {
      expect(svg).not.toHaveAttribute(name);
    }
    expect(svg).toHaveAttribute("class", "x");
    expect(svg).toHaveAttribute("width", "20");
    expect(svg).toHaveAttribute("fill", "red");
    expect(renderedPaths(svg)).toEqual(corePaths("acorn", "bold"));
  });
});

describe("reactivity", () => {
  test("every prop updates the same svg", () => {
    const [weight, setWeight] = createSignal<IconWeight>("regular");
    const [size, setSize] = createSignal(16);
    const [color, setColor] = createSignal<string | undefined>(undefined);
    const [mirrored, setMirrored] = createSignal(false);
    const [alt, setAlt] = createSignal<string | undefined>(undefined);
    const { container } = render(() => (
      <AcornIcon
        weight={weight()}
        size={size()}
        color={color()}
        mirrored={mirrored()}
        alt={alt()}
      />
    ));
    const svg = svgOf(container);

    setWeight("duotone");
    setSize(40);
    setColor("teal");
    setMirrored(true);
    setAlt("Acorn");
    flush();

    expect(svgOf(container)).toBe(svg);
    expect(renderedPaths(svg)).toEqual(corePaths("acorn", "duotone"));
    expect(svg).toHaveAttribute("width", "40");
    expect(svg).toHaveAttribute("fill", "teal");
    expect(svg).toHaveAttribute("transform", "scale(-1, 1)");
    expect(svg.querySelector("title")).toHaveTextContent("Acorn");

    setMirrored(false);
    setAlt(undefined);
    flush();
    expect(svg).not.toHaveAttribute("transform");
    expect(svg.querySelector("title")).toBeNull();
  });
});

describe("IconContext", () => {
  test("sets defaults for the icons below it", () => {
    const { container } = render(() => (
      <IconContext value={{ size: 32, color: "navy", weight: "fill", mirrored: true }}>
        <AcornIcon />
      </IconContext>
    ));
    const svg = svgOf(container);
    expect(svg).toHaveAttribute("width", "32");
    expect(svg).toHaveAttribute("fill", "navy");
    expect(svg).toHaveAttribute("transform", "scale(-1, 1)");
    expect(renderedPaths(svg)).toEqual(corePaths("acorn", "fill"));
  });

  test("a partial value keeps the other defaults", () => {
    const { container } = render(() => (
      <IconContext value={{ weight: "bold" }}>
        <AcornIcon />
      </IconContext>
    ));
    const svg = svgOf(container);
    expect(svg).toHaveAttribute("width", "1em");
    expect(svg).toHaveAttribute("fill", "currentColor");
    expect(renderedPaths(svg)).toEqual(corePaths("acorn", "bold"));
  });

  test("a prop on the icon wins over the context", () => {
    const { container } = render(() => (
      <IconContext value={{ size: 32, weight: "fill", mirrored: true, class: "from-context" }}>
        <AcornIcon size={16} weight="thin" mirrored={false} class="from-prop" />
      </IconContext>
    ));
    const svg = svgOf(container);
    expect(svg).toHaveAttribute("width", "16");
    expect(svg).not.toHaveAttribute("transform");
    expect(svg).toHaveAttribute("class", "from-prop");
    expect(renderedPaths(svg)).toEqual(corePaths("acorn", "thin"));
  });

  test("a store as the value keeps the defaults reactive", () => {
    const [defaults, setDefaults] = createStore<IconProps>({ weight: "regular" });
    const { container } = render(() => (
      <IconContext value={defaults}>
        <AcornIcon />
      </IconContext>
    ));
    const svg = svgOf(container);

    setDefaults((draft) => {
      draft.weight = "duotone";
      draft.size = 40;
      draft.mirrored = true;
    });
    flush();

    expect(svgOf(container)).toBe(svg);
    expect(renderedPaths(svg)).toEqual(corePaths("acorn", "duotone"));
    expect(svg).toHaveAttribute("width", "40");
    expect(svg).toHaveAttribute("transform", "scale(-1, 1)");
  });

  test("passes svg attributes to every icon", () => {
    const { container } = render(() => (
      <IconContext value={{ "aria-hidden": "true", class: "icon" }}>
        <AcornIcon />
      </IconContext>
    ));
    expect(svgOf(container)).toHaveAttribute("aria-hidden", "true");
    expect(svgOf(container)).toHaveAttribute("class", "icon");
  });
});

describe("IconBase", () => {
  test("draws a custom icon from its weights", () => {
    const square = () => <path d="M0,0H256V256H0Z" />;
    const weights: IconWeights = {
      thin: square,
      light: square,
      regular: square,
      bold: () => <path d="M32,32H224V224H32Z" />,
      fill: square,
      duotone: square,
    };
    const { container } = render(() => <IconBase weights={weights} weight="bold" size={24} />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute("width", "24");
    expect(renderedPaths(svg)).toEqual([{ d: "M32,32H224V224H32Z", opacity: null }]);
  });
});
