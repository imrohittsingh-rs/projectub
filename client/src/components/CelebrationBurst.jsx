const CELEBRATION_PARTICLES = [
  { tx: "0px", ty: "-20px", color: "#22a559", size: 5, delay: "0ms" },
  { tx: "15px", ty: "-14px", color: "#f5a623", size: 4, delay: "20ms" },
  { tx: "21px", ty: "0px", color: "#0070f3", size: 5, delay: "10ms" },
  { tx: "14px", ty: "15px", color: "#50e3c2", size: 4, delay: "25ms" },
  { tx: "0px", ty: "20px", color: "#22a559", size: 4, delay: "15ms" },
  { tx: "-15px", ty: "14px", color: "#f5a623", size: 5, delay: "20ms" },
  { tx: "-21px", ty: "-1px", color: "#50e3c2", size: 4, delay: "10ms" },
  { tx: "-14px", ty: "-15px", color: "#0070f3", size: 5, delay: "25ms" },
];

const CelebrationBurst = () => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center motion-reduce:hidden"
  >
    <span className="animate-celebration-ring absolute h-5 w-5 rounded-[6px] border-2 border-[#22a559]" />
    {CELEBRATION_PARTICLES.map((p, index) => (
      <span
        key={index}
        className="animate-celebration-particle absolute rounded-full"
        style={{
          "--tx": p.tx,
          "--ty": p.ty,
          width: p.size,
          height: p.size,
          backgroundColor: p.color,
          animationDelay: p.delay,
        }}
      />
    ))}
  </span>
);

export default CelebrationBurst;
