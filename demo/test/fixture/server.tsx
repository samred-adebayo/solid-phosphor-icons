// Renders one icon to a string, as server-side rendering does.
import { renderToString } from "@solidjs/web";
import { IconContext } from "solid-phosphor-icons";
import { AcornIcon } from "solid-phosphor-icons/icons/acorn";

export const html = renderToString(() => (
  <IconContext value={{ size: 32 }}>
    <AcornIcon weight="duotone" alt="Acorn" class="icon" />
  </IconContext>
));
