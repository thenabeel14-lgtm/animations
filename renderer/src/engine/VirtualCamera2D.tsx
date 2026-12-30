import { createContext, useContext, type ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { CameraState, CameraTrack } from "./cameraTrack";
import { VIEW } from "./core";
import { THEME } from "./theme";

const CameraContext = createContext<CameraTrack | null>(null);

export const useCameraTrack = (): CameraTrack => {
  const track = useContext(CameraContext);
  if (!track) throw new Error("put this inside <VirtualCamera2D>");
  return track;
};

export const useCamera = (): CameraState => useCameraTrack().at(useCurrentFrame());

/** Gives the camera to every layer, effect and label inside it. */
export const VirtualCamera2D = ({ track, children }: { track: CameraTrack; children: ReactNode }) => (
  <CameraContext.Provider value={track}>
    <AbsoluteFill style={{ width: VIEW.width, height: VIEW.height, backgroundColor: THEME.paper, overflow: "hidden" }}>
      {children}
    </AbsoluteFill>
  </CameraContext.Provider>
);
