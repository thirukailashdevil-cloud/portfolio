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
          background: "linear-gradient(135deg, #0066FF 0%, #00E5FF 100%)",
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
            background: "#000000",
            borderRadius: 6,
            fontSize: 14,
            fontWeight: 900,
            fontFamily: "monospace",
          }}
        >
          <span style={{ color: "#FFFFFF" }}>R</span>
          <span style={{ color: "#00E5FF", marginLeft: -1 }}>T</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
