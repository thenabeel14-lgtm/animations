import { Composition, Still } from "remotion";
import { CastBiblePreview } from "./cast-preview/CastBiblePreview";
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
    <Still id="CastBiblePreview" component={CastBiblePreview} width={WIDTH} height={HEIGHT} />
  </>
);
