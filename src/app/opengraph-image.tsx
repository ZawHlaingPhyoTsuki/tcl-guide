import { ImageResponse } from "next/og";

export const alt = "TCL Guide — Find food in Tachileik";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: "#faf7f2",
        color: "#272b38",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div
          style={{
            width: 64,
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            background: "#d96b27",
            color: "#fffaf4",
            fontSize: 36,
          }}
        >
          T
        </div>
        <div style={{ fontSize: 38, fontWeight: 700, letterSpacing: -0.5 }}>TCL Guide</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>
          Find food in Tachileik
        </div>
        <div style={{ fontSize: 32, color: "#6a6f7d" }}>
          Restaurants · Cafes · Bakeries · Street food
        </div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontSize: 26,
          color: "#d96b27",
          fontWeight: 600,
        }}
      >
        Tachileik, Myanmar · Food directory
      </div>
    </div>,
    size,
  );
}
