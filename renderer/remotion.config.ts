import { Config } from "@remotion/cli/config";

Config.setCodec("h264");
Config.setCrf(15);
Config.setPixelFormat("yuv420p");
Config.setColorSpace("bt709");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);

// Set REMOTION_BROWSER to use an installed headless Chrome instead of downloading one.
if (process.env.REMOTION_BROWSER) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
}

// Rive files and the rive player are plain files to copy, not code to parse.
Config.overrideWebpackConfig((config) => ({
  ...config,
  module: {
    ...config.module,
    rules: [...(config.module?.rules ?? []), { test: /\.(wasm|riv)$/, type: "asset/resource" }],
  },
}));
