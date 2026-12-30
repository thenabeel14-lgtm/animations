import { Composition } from "remotion";
import { StickmanPhysics } from "./StickmanPhysics";
import { FPS, HEIGHT, WIDTH } from "./video";

export const Root = () => (
  <Composition
    id="StickmanPhysics"
    component={StickmanPhysics}
    width={WIDTH}
    height={HEIGHT}
    fps={FPS}
    durationInFrames={4 * FPS}
  />
);
