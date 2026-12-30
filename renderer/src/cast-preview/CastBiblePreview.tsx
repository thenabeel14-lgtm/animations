import { AbsoluteFill } from "remotion";
import { useCastFont } from "../engine/cast/useCastFont";
import { Board } from "./Board";

/** The approved cast, on one sheet. */
export const CastBiblePreview = () => {
  useCastFont();
  return <AbsoluteFill><Board /></AbsoluteFill>;
};
