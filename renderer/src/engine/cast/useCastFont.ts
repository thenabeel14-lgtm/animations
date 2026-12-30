import "@fontsource-variable/baloo-2";
import { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";

/** Holds the render until the font on the props (50 kg, 100x, TICKET) is loaded. Call it once per video. */
export const useCastFont = () => {
  const [wait] = useState(() => delayRender("cast font"));
  useEffect(() => {
    void Promise.all([500, 600, 700, 800].map((w) => document.fonts.load(`${w} 40px "Baloo 2 Variable"`))).then(() => continueRender(wait));
  }, [wait]);
};
