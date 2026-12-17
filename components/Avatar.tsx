export const AVATARS = ["bear", "rabbit", "cat", "fox", "panda", "owl", "penguin", "frog"] as const;
export type AvatarKind = (typeof AVATARS)[number];
export const AVATAR_NAMES: Record<AvatarKind, string> = {
  bear: "Bear", rabbit: "Rabbit", cat: "Cat", fox: "Fox", panda: "Panda", owl: "Owl", penguin: "Penguin", frog: "Frog",
};

export function Avatar({ kind, size = 120, live = false }: { kind: string; size?: number; live?: boolean }) {
  const k = (AVATARS as readonly string[]).includes(kind) ? (kind as AvatarKind) : "bear";
  return (
    <svg className={live ? "bob" : ""} style={{ width: size, height: size, display: "block" }} viewBox="0 0 100 100" role="img" aria-label={`${AVATAR_NAMES[k]} avatar`} fill="none">
      {k === "bear" && (<>
        <circle cx="50" cy="50" r="48" fill="#FBE5D3"/>
        <circle cx="27" cy="30" r="11" fill="#B07A4F" stroke="#5A3A1E" strokeWidth="3"/><circle cx="73" cy="30" r="11" fill="#B07A4F" stroke="#5A3A1E" strokeWidth="3"/>
        <circle cx="50" cy="56" r="34" fill="#C28E5E" stroke="#5A3A1E" strokeWidth="3"/>
        <ellipse cx="50" cy="67" rx="15" ry="11" fill="#F0D4B0"/>
        <circle className="blink" cx="39" cy="50" r="4.2" fill="#2B1A10"/><circle className="blink" cx="61" cy="50" r="4.2" fill="#2B1A10"/>
        <ellipse cx="50" cy="62" rx="5" ry="3.6" fill="#2B1A10"/><path d="M43 70q7 6 14 0" stroke="#2B1A10" strokeWidth="3" strokeLinecap="round"/>
      </>)}
      {k === "rabbit" && (<>
        <circle cx="50" cy="50" r="48" fill="#E9E2F7"/>
        <ellipse cx="37" cy="24" rx="9" ry="22" fill="#FFFFFF" stroke="#6B5B8C" strokeWidth="3"/><ellipse cx="63" cy="24" rx="9" ry="22" fill="#FFFFFF" stroke="#6B5B8C" strokeWidth="3"/>
        <ellipse cx="37" cy="26" rx="4" ry="14" fill="#F9A8C0"/><ellipse cx="63" cy="26" rx="4" ry="14" fill="#F9A8C0"/>
        <circle cx="50" cy="62" r="30" fill="#FFFFFF" stroke="#6B5B8C" strokeWidth="3"/>
        <circle className="blink" cx="40" cy="58" r="4" fill="#2B2440"/><circle className="blink" cx="60" cy="58" r="4" fill="#2B2440"/>
        <circle cx="32" cy="68" r="5" fill="#F9A8C0" opacity="0.7"/><circle cx="68" cy="68" r="5" fill="#F9A8C0" opacity="0.7"/>
        <ellipse cx="50" cy="66" rx="4" ry="3" fill="#E58AA5"/><path d="M44 72q6 5 12 0" stroke="#2B2440" strokeWidth="3" strokeLinecap="round"/>
      </>)}
      {k === "cat" && (<>
        <circle cx="50" cy="50" r="48" fill="#FFF3C4"/>
        <path d="M22 44L26 14L46 30z" fill="#F7A072" stroke="#8A4A22" strokeWidth="3" strokeLinejoin="round"/><path d="M78 44L74 14L54 30z" fill="#F7A072" stroke="#8A4A22" strokeWidth="3" strokeLinejoin="round"/>
        <ellipse cx="50" cy="60" rx="32" ry="28" fill="#F7B785" stroke="#8A4A22" strokeWidth="3"/>
        <ellipse className="blink" cx="39" cy="56" rx="4" ry="5" fill="#2B1A10"/><ellipse className="blink" cx="61" cy="56" rx="4" ry="5" fill="#2B1A10"/>
        <path d="M46 64h8l-4 5z" fill="#E58AA5"/><path d="M50 69v3M44 74q6 4 6-2M56 74q-6 4-6-2" stroke="#2B1A10" strokeWidth="2.6" strokeLinecap="round"/>
        <path d="M22 62h12M22 70l12-3M78 62H66M78 70l-12-3" stroke="#8A4A22" strokeWidth="2.4" strokeLinecap="round"/>
      </>)}
      {k === "fox" && (<>
        <circle cx="50" cy="50" r="48" fill="#DCEBFA"/>
        <path d="M20 46L24 12L48 32z" fill="#E07B39" stroke="#7A3A14" strokeWidth="3" strokeLinejoin="round"/><path d="M80 46L76 12L52 32z" fill="#E07B39" stroke="#7A3A14" strokeWidth="3" strokeLinejoin="round"/>
        <ellipse cx="50" cy="58" rx="34" ry="30" fill="#E98A47" stroke="#7A3A14" strokeWidth="3"/>
        <path d="M50 88C34 84 22 70 18 58Q50 72 82 58C78 70 66 84 50 88z" fill="#FFFFFF"/>
        <circle className="blink" cx="39" cy="54" r="4" fill="#2B1A10"/><circle className="blink" cx="61" cy="54" r="4" fill="#2B1A10"/>
        <ellipse cx="50" cy="78" rx="5" ry="3.6" fill="#2B1A10"/><path d="M50 82v3M44 87q6 4 6-2M56 87q-6 4-6-2" stroke="#2B1A10" strokeWidth="2.4" strokeLinecap="round"/>
      </>)}
      {k === "panda" && (<>
        <circle cx="50" cy="50" r="48" fill="#C5EBCF"/>
        <circle cx="26" cy="29" r="12" fill="#2B3A4A"/><circle cx="74" cy="29" r="12" fill="#2B3A4A"/>
        <circle cx="50" cy="56" r="33" fill="#FFFFFF" stroke="#2B3A4A" strokeWidth="3"/>
        <ellipse cx="37" cy="52" rx="9" ry="11" fill="#2B3A4A" transform="rotate(-18 37 52)"/><ellipse cx="63" cy="52" rx="9" ry="11" fill="#2B3A4A" transform="rotate(18 63 52)"/>
        <circle className="blink" cx="38" cy="52" r="3.4" fill="#FFFFFF"/><circle className="blink" cx="62" cy="52" r="3.4" fill="#FFFFFF"/>
        <ellipse cx="50" cy="65" rx="5.5" ry="4" fill="#2B3A4A"/><path d="M43 72q7 6 14 0" stroke="#2B3A4A" strokeWidth="3" strokeLinecap="round"/>
      </>)}
      {k === "owl" && (<>
        <circle cx="50" cy="50" r="48" fill="#DDD2F4"/>
        <path d="M24 40L22 14L42 28z" fill="#B58A5C" stroke="#5A3A1E" strokeWidth="3" strokeLinejoin="round"/><path d="M76 40L78 14L58 28z" fill="#B58A5C" stroke="#5A3A1E" strokeWidth="3" strokeLinejoin="round"/>
        <ellipse cx="50" cy="58" rx="32" ry="34" fill="#B58A5C" stroke="#5A3A1E" strokeWidth="3"/>
        <ellipse cx="50" cy="74" rx="18" ry="14" fill="#E8CFA8"/>
        <circle cx="37" cy="50" r="12" fill="#FFFFFF" stroke="#5A3A1E" strokeWidth="3"/><circle cx="63" cy="50" r="12" fill="#FFFFFF" stroke="#5A3A1E" strokeWidth="3"/>
        <circle className="blink" cx="37" cy="51" r="5" fill="#2B1A10"/><circle className="blink" cx="63" cy="51" r="5" fill="#2B1A10"/>
        <path d="M45 60h10l-5 10z" fill="#F2A33A" stroke="#8A5A10" strokeWidth="2.4" strokeLinejoin="round"/>
      </>)}
      {k === "penguin" && (<>
        <circle cx="50" cy="50" r="48" fill="#BFDDF8"/>
        <ellipse cx="50" cy="56" rx="31" ry="36" fill="#2F4A63" stroke="#16283A" strokeWidth="3"/>
        <ellipse cx="50" cy="64" rx="21" ry="26" fill="#FFFFFF"/>
        <circle cx="41" cy="44" r="5.5" fill="#FFFFFF"/><circle cx="59" cy="44" r="5.5" fill="#FFFFFF"/>
        <circle className="blink" cx="41" cy="44" r="2.8" fill="#16283A"/><circle className="blink" cx="59" cy="44" r="2.8" fill="#16283A"/>
        <path d="M43 52h14l-7 9z" fill="#F2A33A" stroke="#8A5A10" strokeWidth="2.4" strokeLinejoin="round"/>
        <circle cx="34" cy="54" r="4.5" fill="#F9A8C0" opacity="0.8"/><circle cx="66" cy="54" r="4.5" fill="#F9A8C0" opacity="0.8"/>
      </>)}
      {k === "frog" && (<>
        <circle cx="50" cy="50" r="48" fill="#FFE9A8"/>
        <ellipse cx="50" cy="60" rx="35" ry="28" fill="#7DBE6E" stroke="#2F6A2A" strokeWidth="3"/>
        <circle cx="33" cy="36" r="13" fill="#7DBE6E" stroke="#2F6A2A" strokeWidth="3"/><circle cx="67" cy="36" r="13" fill="#7DBE6E" stroke="#2F6A2A" strokeWidth="3"/>
        <circle cx="33" cy="36" r="8.5" fill="#FFFFFF"/><circle cx="67" cy="36" r="8.5" fill="#FFFFFF"/>
        <circle className="blink" cx="34" cy="37" r="4.2" fill="#1B2A10"/><circle className="blink" cx="66" cy="37" r="4.2" fill="#1B2A10"/>
        <path d="M28 66q22 16 44 0" stroke="#1B2A10" strokeWidth="3.4" strokeLinecap="round"/>
        <circle cx="46" cy="55" r="1.8" fill="#1B2A10"/><circle cx="54" cy="55" r="1.8" fill="#1B2A10"/>
        <circle cx="25" cy="64" r="5" fill="#F9A8C0" opacity="0.7"/><circle cx="75" cy="64" r="5" fill="#F9A8C0" opacity="0.7"/>
      </>)}
    </svg>
  );
}
