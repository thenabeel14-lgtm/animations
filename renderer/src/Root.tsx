import { Composition, Still } from "remotion";
import { CastBiblePreview } from "./cast-preview/CastBiblePreview";
import { MainVideo, timeline } from "./MainVideo";
import { Ep01Demo30s } from "./scenes/ep01_demo30s/Ep01Demo30s";
import { timeline as demo30s } from "./scenes/ep01_demo30s/timing";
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
    <Composition id="Ep01Demo30s" component={Ep01Demo30s} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={demo30s.totalFrames} />
    <Still id="CastBiblePreview" component={CastBiblePreview} width={WIDTH} height={HEIGHT} />
  </>
);
