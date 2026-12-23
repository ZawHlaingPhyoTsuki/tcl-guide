import { ImageResponse } from "next/og";

export const alt = "TCL Guide — Find places in Tachileik";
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
        background: "#f7f5ee",
        color: "#16241e",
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
            borderRadius: 12,
            background: "#e6b44a",
            color: "#1f1808",
            fontSize: 36,
          }}
        >
          T
        </div>
        <div style={{ fontSize: 38, fontWeight: 700, letterSpacing: -0.5 }}>TCL Guide</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>
          Find your way around Tachileik.
        </div>
        <div style={{ fontSize: 32, color: "#56645c" }}>Restaurants · Cafes · Shops · Services</div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontSize: 26,
          color: "#1e4a3a",
          fontWeight: 600,
        }}
      >
        Tachileik, Shan State · Local directory
      </div>
    </div>,
    size,
  );
}
