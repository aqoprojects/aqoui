import { AqoShowcase } from "./showcase";
import { AqoSliderShowcase } from "./slider";
import { AqoTagShowcase } from "./tag";
import { AqoTextEditorShowcase } from "./text-editor";
import { AqoToggleShowcase } from "./toggle";
import { AqoTooltipShowcase } from "./tooltip";
import { AqoVideoPlayerShowcase } from "./video-player";

/** Showcases of Toggle, Tooltip, Slider, Tags, Text editor and Video player on one page. */
export function AqoShowcaseExtra() {
  return (
    <>
      {/* <AqoToggleShowcase />
      <AqoTooltipShowcase />
      <AqoSliderShowcase />
      <AqoTagShowcase />
      <AqoTextEditorShowcase /> */}
      <AqoVideoPlayerShowcase />
    </>
  );
}

/** Everything: your earlier components plus the six above. Render this to see the whole base library. */
export function AqoShowcaseAll() {
  return (
    <>
      <AqoShowcase />
      <AqoShowcaseExtra />
    </>
  );
}