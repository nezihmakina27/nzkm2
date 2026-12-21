"use client";

const IMAGES = [
  "/uploads/hero-slide-shima.jpg?v=1",
  "/uploads/hero-slide-shima2.jpg?v=1",
  "/uploads/hero-slide-3.jpg?v=1",
];

export function HeroVisualSlider() {
  return (
    <div className="hero-slide-wrap" style={{ ['--count' as any]: IMAGES.length }}>
      <div className="hero-slide-track">
        {IMAGES.concat(IMAGES).map((src, i) => (
          <img key={i} src={src} alt="Ürün görseli" className="hero-slide-img" />
        ))}
      </div>
    </div>
  );
}
