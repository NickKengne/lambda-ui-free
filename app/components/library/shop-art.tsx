import type { ReactNode } from "react";

/** Flat drawings of a small home shop, in any color. Nothing here is a real product. */
const mix = (color: string, other: string, share: number) => `color-mix(in srgb, ${color}, ${other} ${share}%)`;
const WOOD = "#b98a5e";
const WOOD_DARK = "#96683f";

function Scene({ color, children, tall }: { color: string; children: ReactNode; tall?: boolean }) {
  const wall = mix(color, "#f1ede6", 86);
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="400" height="500" fill={wall} />
      <rect y={tall ? 420 : 370} width="400" height="140" fill={mix(wall, "#8a7a66", 14)} />
      {children}
    </svg>
  );
}
const Shadow = ({ y, rx, x = 200 }: { y: number; rx: number; x?: number }) => <ellipse cx={x} cy={y} rx={rx} ry={rx * 0.09} fill="#3a2f25" opacity=".16" />;

export const ART: Record<string, (color: string) => ReactNode> = {
  lamp: (c) => (
    <Scene color={c}>
      <Shadow y={404} rx={92} />
      <path d="M126 236h148L306 372H94z" fill="#fff" opacity=".28" />
      <rect x="193" y="220" width="14" height="150" fill={WOOD} /><rect x="201" y="220" width="6" height="150" fill={WOOD_DARK} />
      <path d="M150 404c0-22 20-36 50-36s50 14 50 36z" fill={mix(c, "#000", 14)} /><path d="M206 368c26 2 44 15 44 36h-36c2-14 0-28-8-36z" fill={mix(c, "#000", 28)} />
      <path d="M144 112h112l38 124H106z" fill={c} /><path d="M216 112h40l38 124h-62z" fill={mix(c, "#000", 13)} /><path d="M106 236h188v7H106z" fill={mix(c, "#fff", 55)} />
    </Scene>
  ),
  vase: (c) => (
    <Scene color={c}>
      <Shadow y={408} rx={86} />
      <g fill="none" stroke="#6f7f58" strokeWidth="4" strokeLinecap="round"><path d="M196 208C190 150 168 116 146 86M204 208c2-60 16-98 34-138M200 208c-2-60 0-100-6-148M208 208c18-44 42-64 66-78" /></g>
      <g fill="#8c9c70"><ellipse cx="142" cy="80" rx="12" ry="24" transform="rotate(-34 142 80)" /><ellipse cx="166" cy="122" rx="10" ry="22" transform="rotate(38 166 122)" /><ellipse cx="193" cy="52" rx="12" ry="26" /><ellipse cx="241" cy="62" rx="12" ry="25" transform="rotate(22 241 62)" /><ellipse cx="228" cy="112" rx="10" ry="22" transform="rotate(-26 228 112)" /><ellipse cx="282" cy="124" rx="11" ry="24" transform="rotate(62 282 124)" /></g>
      <path d="M176 204h48c0 34 62 52 62 116 0 54-34 88-86 88s-86-34-86-88c0-64 62-82 62-116z" fill={c} /><path d="M208 204h16c0 34 62 52 62 116 0 54-34 88-86 88 62-30 62-150 8-204z" fill={mix(c, "#000", 13)} />
      <ellipse cx="200" cy="204" rx="25" ry="6" fill={mix(c, "#000", 38)} /><path d="M142 300c4-24 16-38 30-48" stroke={mix(c, "#fff", 45)} strokeWidth="7" strokeLinecap="round" fill="none" />
    </Scene>
  ),
  chair: (c) => (
    <Scene color={c} tall>
      <Shadow y={446} rx={118} />
      <g stroke={WOOD_DARK} strokeWidth="13" strokeLinecap="round"><path d="M136 318l-10 104M268 318l10 104" /></g>
      <rect x="102" y="92" width="196" height="196" rx="46" fill={mix(c, "#000", 10)} /><rect x="116" y="104" width="168" height="172" rx="36" fill={c} />
      <path d="M200 108v160M156 112v152M244 112v152" stroke={mix(c, "#000", 12)} strokeWidth="3" />
      <rect x="88" y="258" width="224" height="66" rx="30" fill={c} /><path d="M92 300c6 16 18 24 34 24h148c16 0 28-8 34-24z" fill={mix(c, "#000", 16)} />
      <g stroke={WOOD} strokeWidth="14" strokeLinecap="round"><path d="M114 326l-14 118M286 326l14 118" /></g>
    </Scene>
  ),
  mug: (c) => (
    <Scene color={c}>
      <Shadow y={402} rx={112} x={208} />
      <path d="M272 262c58-10 66 82-10 82" fill="none" stroke={mix(c, "#000", 14)} strokeWidth="20" strokeLinecap="round" />
      <path d="M122 226h158v128c0 30-18 48-46 48h-66c-28 0-46-18-46-48z" fill={c} /><path d="M236 226h44v128c0 30-18 48-46 48h-22c20-10 24-60 24-176z" fill={mix(c, "#000", 13)} />
      <ellipse cx="201" cy="226" rx="79" ry="15" fill={mix(c, "#fff", 35)} /><ellipse cx="201" cy="228" rx="68" ry="11" fill="#5a3a28" />
      <g fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".55"><path d="M176 190c-12-18 12-28 0-48M214 190c-12-18 12-28 0-48" /></g>
      <path d="M144 262v76" stroke={mix(c, "#fff", 45)} strokeWidth="7" strokeLinecap="round" />
    </Scene>
  ),
  stool: (c) => (
    <Scene color={c} tall>
      <Shadow y={448} rx={104} />
      <path d="M200 232v206" stroke={WOOD_DARK} strokeWidth="13" strokeLinecap="round" /><path d="M138 360h124" stroke={WOOD_DARK} strokeWidth="9" strokeLinecap="round" />
      <path d="M150 232l-32 212M250 232l32 212" stroke={WOOD} strokeWidth="15" strokeLinecap="round" />
      <ellipse cx="200" cy="222" rx="108" ry="28" fill={mix(c, "#000", 18)} /><ellipse cx="200" cy="208" rx="108" ry="28" fill={c} /><ellipse cx="184" cy="203" rx="70" ry="13" fill={mix(c, "#fff", 18)} />
    </Scene>
  ),
  blanket: (c) => (
    <Scene color={c}>
      <Shadow y={406} rx={150} />
      {[0, 1, 2, 3].map((i) => <g key={i}><rect x={72 + i * 4} y={334 - i * 58} width={256 - i * 8} height="66" rx="26" fill={i % 2 ? mix(c, "#fff", 24) : c} /><path d={`M${98 + i * 4} ${392 - i * 58}h${204 - i * 8}`} stroke={mix(c, "#000", 20)} strokeWidth="4" strokeLinecap="round" opacity=".5" /></g>)}
      <g stroke={mix(c, "#fff", 40)} strokeWidth="5" strokeLinecap="round">{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${112 + i * 22} 226v22`} />)}</g>
      <path d="M112 226h176" stroke={mix(c, "#fff", 40)} strokeWidth="5" strokeLinecap="round" />
    </Scene>
  ),
  clock: (c) => (
    <Scene color={c}>
      <circle cx="206" cy="222" r="116" fill="#3a2f25" opacity=".12" />
      <circle cx="200" cy="212" r="116" fill={c} /><circle cx="200" cy="212" r="97" fill={mix(c, "#fff", 84)} />
      <g stroke={mix(c, "#000", 45)} strokeWidth="6" strokeLinecap="round">{Array.from({ length: 12 }, (_, i) => <path key={i} d={i % 3 ? "M200 128v7" : "M200 126v15"} transform={`rotate(${i * 30} 200 212)`} />)}</g>
      <path d="M200 212l-42-30M200 212l30-56" stroke="#2f2823" strokeWidth="9" strokeLinecap="round" /><circle cx="200" cy="212" r="9" fill="#2f2823" />
    </Scene>
  ),
  bowl: (c) => (
    <Scene color={c}>
      <Shadow y={406} rx={98} />
      <circle cx="160" cy="258" r="38" fill="#d9822b" /><circle cx="238" cy="254" r="42" fill="#e09a3e" /><circle cx="200" cy="236" r="40" fill="#c96f22" />
      <path d="M200 196c2-12 10-18 20-20" stroke="#5d6b45" strokeWidth="5" strokeLinecap="round" fill="none" /><path d="M210 190c10-14 26-14 34-8-8 10-22 14-34 8z" fill="#7d8c5b" />
      <path d="M76 272h248c0 76-46 122-92 126v8h-64v-8c-46-4-92-50-92-126z" fill={c} /><path d="M246 272h78c0 76-46 122-92 126v8h-22c26-30 36-80 36-134z" fill={mix(c, "#000", 13)} />
      <rect x="68" y="264" width="264" height="16" rx="8" fill={mix(c, "#fff", 28)} />
    </Scene>
  ),
  planter: (c) => (
    <Scene color={c}>
      <Shadow y={408} rx={86} />
      <g fill="#5f7a4e"><path d="M200 290C120 270 86 210 92 150c60 10 104 60 108 140zM200 290c80-20 114-80 108-140-60 10-104 60-108 140z" /></g>
      <path d="M200 296c-40-70-34-160 0-214 34 54 40 144 0 214z" fill="#7a9664" /><path d="M200 96v196" stroke="#4d6640" strokeWidth="4" />
      <path d="M126 288h148l-16 120H142z" fill={c} /><path d="M226 288h48l-16 120h-48z" fill={mix(c, "#000", 13)} /><rect x="116" y="270" width="168" height="30" rx="8" fill={mix(c, "#fff", 18)} />
    </Scene>
  ),
};

/** Other views of the lamp: at night, from close, and with its sizes. */
export const LAMP_VIEWS: Record<string, (color: string) => ReactNode> = {
  night: (c) => (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs><radialGradient id="glow" cx=".5" cy=".42" r=".62"><stop offset="0" stopColor="#ffdf9e" stopOpacity=".85" /><stop offset="1" stopColor="#ffdf9e" stopOpacity="0" /></radialGradient></defs>
      <rect width="400" height="500" fill="#2b2724" /><rect y="370" width="400" height="130" fill="#221e1b" /><rect width="400" height="500" fill="url(#glow)" />
      <rect x="193" y="220" width="14" height="150" fill={WOOD} /><path d="M150 404c0-22 20-36 50-36s50 14 50 36z" fill={mix(c, "#000", 30)} />
      <path d="M144 112h112l38 124H106z" fill={mix(c, "#ffe2a6", 58)} /><path d="M106 236h188v7H106z" fill="#fff0cc" />
    </svg>
  ),
  close: (c) => (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="400" height="500" fill={mix(c, "#f1ede6", 86)} />
      <path d="M-40 40h480l70 260H-110z" fill={c} /><path d="M240 40h200l70 260H290z" fill={mix(c, "#000", 13)} />
      <g stroke={mix(c, "#000", 16)} strokeWidth="1.500" opacity=".6">{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M-110 ${50 + i * 10}h620`} />)}</g>
      <path d="M-110 300h620v16h-620z" fill={mix(c, "#fff", 55)} /><rect x="176" y="316" width="48" height="190" fill={WOOD} /><path d="M206 316h18v190h-18z" fill={WOOD_DARK} />
      <g stroke={WOOD_DARK} strokeWidth="2" opacity=".5" fill="none"><path d="M186 320c4 60-4 120 2 186M196 320c-4 70 6 110 0 186" /></g>
    </svg>
  ),
  sizes: (c) => (
    <Scene color={c}>
      {[{ x: 96, s: 0.52 }, { x: 196, s: 0.72 }, { x: 318, s: 0.92 }].map(({ x, s }) => <g key={x} transform={`translate(${x - 200 * s} ${404 - 404 * s})`}><g transform={`scale(${s})`}><rect x="193" y="220" width="14" height="150" fill={WOOD} /><path d="M150 404c0-22 20-36 50-36s50 14 50 36z" fill={mix(c, "#000", 14)} /><path d="M144 112h112l38 124H106z" fill={c} /><path d="M216 112h40l38 124h-62z" fill={mix(c, "#000", 13)} /></g></g>)}
      <g stroke="#3a2f25" strokeWidth="2" opacity=".5"><path d="M24 430h352M24 424v12M376 424v12" /></g>
    </Scene>
  ),
};
