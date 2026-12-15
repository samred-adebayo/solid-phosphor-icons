// An app that uses one icon and the context, imported from the package root.
import { render } from "@solidjs/web";
import { AcornIcon, IconContext } from "solid-phosphor-icons";

render(
  () => (
    <IconContext value={{ size: 32 }}>
      <AcornIcon />
    </IconContext>
  ),
  document.body,
);
