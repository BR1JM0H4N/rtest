import React from "react";
import { Composition } from "remotion";
import { Story } from "./Story";
import { cues } from "./subtitles";
import { FPS, H, W } from "./ui";

const duration = Math.ceil((cues[cues.length - 1].end + 1.9) * FPS);

export const Root: React.FC = () => (
  <Composition id="Story" component={Story} durationInFrames={duration} fps={FPS} width={W} height={H} />
);
