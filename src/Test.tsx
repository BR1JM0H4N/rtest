import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export const Test: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, 149], [60, 520]);
  const opacity = interpolate(frame, [0, 20, 130, 149], [0, 1, 1, 0]);
  const hue = interpolate(frame, [0, 149], [200, 320]);

  return (
    <AbsoluteFill
      style={{
        background: `hsl(${hue}, 60%, 20%)`,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div style={{ color: "white", fontSize: 56, fontFamily: "sans-serif", opacity }}>
        Remotion Test
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 50,
          left: x,
          width: 50,
          height: 50,
          borderRadius: "50%",
          background: "white",
        }}
      />
    </AbsoluteFill>
  );
};
