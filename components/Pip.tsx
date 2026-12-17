export function Pip({ size = 120, mood = "happy" }: { size?: number; mood?: "happy" | "cheer" }) {
  return (
    <svg className="bob" style={{ width: size, height: size, display: "block" }} viewBox="0 0 160 160" role="img" aria-label="Pip, the friendly helper" fill="none">
      <path d="M44 40c-8-14 0-26 12-18M116 40c8-14 0-26-12-18" stroke="#1F5A55" strokeWidth="6" strokeLinecap="round"/>
      {mood === "cheer" && <path d="M24 92c-14-6-18-26-12-38M136 92c14-6 18-26 12-38" stroke="#1F5A55" strokeWidth="7" strokeLinecap="round"/>}
      <ellipse cx="80" cy="94" rx="58" ry="54" fill="#7FD1C7" stroke="#1F5A55" strokeWidth="6"/>
      <ellipse cx="80" cy="108" rx="34" ry="30" fill="#D5F3EE"/>
      <circle cx="40" cy="100" r="8" fill="#F9A8C0" opacity="0.8"/><circle cx="120" cy="100" r="8" fill="#F9A8C0" opacity="0.8"/>
      {mood === "happy" ? (<>
        <circle cx="58" cy="82" r="8" fill="#1F3A4A"/><circle cx="102" cy="82" r="8" fill="#1F3A4A"/><circle cx="61" cy="79" r="2.6" fill="#fff"/><circle cx="105" cy="79" r="2.6" fill="#fff"/>
        <path d="M62 104c8 14 28 14 36 0" stroke="#1F3A4A" strokeWidth="6" strokeLinecap="round"/>
      </>) : (<>
        <path d="M48 82c4-8 14-8 18 0M94 82c4-8 14-8 18 0" stroke="#1F3A4A" strokeWidth="6" strokeLinecap="round"/>
        <path d="M58 102h44c0 18-12 28-22 28s-22-10-22-28z" fill="#fff" stroke="#1F3A4A" strokeWidth="6" strokeLinejoin="round"/>
      </>)}
    </svg>
  );
}

export function PipSays({ children, mood = "happy" }: { children: React.ReactNode; mood?: "happy" | "cheer" }) {
  return (
    <div className="flex items-center gap-4">
      <Pip size={96} mood={mood} />
      <div className="card px-5 py-3 text-lg font-bold max-w-md" role="status">{children}</div>
    </div>
  );
}
