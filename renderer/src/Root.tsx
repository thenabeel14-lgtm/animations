import { Composition } from "remotion";
import { MainVideo, timeline } from "./MainVideo";
import { StickmanPhysics } from "./StickmanPhysics";
import { FPS, HEIGHT, WIDTH } from "./video";

export const Root = () => (
  <>
    <Composition
      id="MainVideo" component={MainVideo} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={timeline.totalFrames}
    />
  <Composition
    id="StickmanPhysics"
    component={StickmanPhysics}
    width={WIDTH}
    height={HEIGHT}
    fps={FPS}
    durationInFrames={4 * FPS}
  />
  </>
);
