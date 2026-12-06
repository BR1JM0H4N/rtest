import React from "react";
import { Composition } from "remotion";
import { Story } from "./Story";
import { cues } from "./subtitles";

export const FPS = 30;
const duration = Math.ceil((cues[cues.length - 1].end + 1) * FPS);

export const Root: React.FC = () => (
  <Composition
    id="Story"
    component={Story}
    durationInFrames={duration}
    fps={FPS}
    width={480}
    height={854}
  />
);
