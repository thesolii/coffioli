import { ImageResponse } from "next/og";

export function coffeeIcon(size: number) {
  const unit = size / 512;
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", background: "#f4eee4" }}>
      <div style={{ display: "flex", position: "relative", width: 340 * unit, height: 340 * unit }}>
        {[132, 182, 232].map((left) => <div key={left} style={{ display: "flex", position: "absolute", left: left * unit, top: 25 * unit, width: 10 * unit, height: 48 * unit, borderRadius: 8 * unit, background: "#b98a68", transform: `rotate(${left === 182 ? 10 : -10}deg)` }} />)}
        <div style={{ display: "flex", position: "absolute", right: 12 * unit, top: 118 * unit, width: 94 * unit, height: 108 * unit, border: `${20 * unit}px solid #a7653f`, borderRadius: 46 * unit }} />
        <div style={{ display: "flex", position: "absolute", left: 50 * unit, top: 100 * unit, width: 230 * unit, height: 180 * unit, borderRadius: `${15 * unit}px ${15 * unit}px ${80 * unit}px ${80 * unit}px`, background: "#a7653f" }} />
        <div style={{ display: "flex", position: "absolute", left: 64 * unit, top: 110 * unit, width: 202 * unit, height: 44 * unit, borderRadius: "50%", border: `${7 * unit}px solid #dfbd97`, background: "#36271e" }} />
        <div style={{ display: "flex", position: "absolute", left: 24 * unit, top: 294 * unit, width: 292 * unit, height: 18 * unit, borderRadius: "50%", background: "#b98a68" }} />
      </div>
    </div>,
    { width: size, height: size },
  );
}
