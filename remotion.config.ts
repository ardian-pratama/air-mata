import { Config } from '@remotion/cli/config';

Config.setEntryPoint('src/index.ts');
Config.setCodec('h264');
Config.setCrf(16);
Config.setPixelFormat('yuv420p');
Config.setVideoImageFormat('png');
Config.setOverwriteOutput(true);
