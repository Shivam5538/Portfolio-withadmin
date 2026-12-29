import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0F172A 0%, #1E1B4B 55%, #0B1120 100%)",
          borderRadius: "40px",
          border: "6px solid #6366F1",
          color: "#FFFFFF",
          fontSize: 78,
          fontWeight: 800,
          letterSpacing: "-0.04em",
          fontFamily: "sans-serif",
        }}
      >
        <span>S</span>
        <span style={{ color: "#8B5CF6" }}>Z</span>
      </div>
    ),
    { ...size }
  );
}
