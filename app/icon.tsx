import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0ea5e9 0%, #10b981 100%)",
          borderRadius: 8,
          padding: 2,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#090d16",
            borderRadius: 6,
            fontSize: 15,
            fontWeight: 900,
            fontFamily: "monospace",
          }}
        >
          <span style={{ color: "#38bdf8" }}>R</span>
          <span style={{ color: "#34d399", marginLeft: -1 }}>T</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
