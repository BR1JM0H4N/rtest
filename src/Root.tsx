import { Composition } from "remotion";
import { Test } from "./Test";

export const Root: React.FC = () => (
  <Composition
    id="Test"
    component={Test}
    durationInFrames={150}
    fps={30}
    width={640}
    height={360}
  />
);
