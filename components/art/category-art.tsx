import { useId, type ReactNode } from "react";
import type { CategorySlug } from "@/lib/data/types";

/**
 * Plain technical line drawings used until product photos arrive.
 * Drawn on a 400 x 400 grid. Gold marks the working part of each product.
 */
const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, index) => from + index * step);

const gold = "var(--color-gold)";

/** `clip` keeps clip path ids unique when a drawing appears more than once. */
const drawings: Record<CategorySlug, (clip: string) => ReactNode> = {
  "led-headlights": () => (
    <>
      <path d="M200 14V392" strokeDasharray="10 4 2 4" opacity=".35" />
      <rect x="181" y="34" width="38" height="152" rx="4" />
      <rect x="189" y="56" width="22" height="72" fill={gold} stroke={gold} />
      {range(65, 119, 9).map((y) => <path key={y} d={`M189 ${y}H211`} stroke="var(--art-ground, var(--color-graphite))" />)}
      <circle cx="200" cy="152" r="6" />
      <path d="M196 152H204" />
      <path d="M176 186H224L234 208H166Z" />
      <path d="M148 208H252V222H148ZM130 210H148V220H130ZM252 210H270V220H252ZM190 222V232M210 222V232" />
      <rect x="158" y="222" width="84" height="13" rx="4" />
      <path d="M152 235H248V318H152Z" />
      {range(160, 240, 8).map((x) => <path key={x} d={`M${x} 241V312`} opacity=".6" />)}
      <path d="M152 318H248L241 356H159Z" />
      {range(326, 347, 7).map((y) => <path key={y} d={`M170 ${y}H230`} opacity=".6" />)}
      <path d="M194 356V366Q194 380 208 380H292M206 356V362Q206 368 212 368H292" />
      <path d="M292 360H322V388H292ZM322 367H334M322 381H334M300 360V388" />
    </>
  ),
  "fog-lights": (clip) => (
    <>
      <path d="M200 20V380M20 200H380" strokeDasharray="10 4 2 4" opacity=".35" />
      <circle cx="200" cy="200" r="128" />
      <circle cx="200" cy="200" r="116" />
      <circle cx="200" cy="200" r="86" />
      {range(0, 345, 15).map((angle) => (
        <path key={angle} d="M200 90V104" transform={`rotate(${angle} 200 200)`} opacity=".6" />
      ))}
      <clipPath id={clip}><path d="M116 210H190L206 194H284V300H116Z" /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <circle cx="200" cy="200" r="78" fill={gold} stroke="none" />
        {range(206, 276, 10).map((y) => <path key={y} d={`M116 ${y}H284`} stroke="var(--art-ground, var(--color-graphite))" />)}
      </g>
      <circle cx="200" cy="200" r="78" />
      <path d="M122 210H190L206 194H278" stroke={gold} />
      <path d="M78 160H52Q40 160 40 172V228Q40 240 52 240H78M322 160H348Q360 160 360 172V228Q360 240 348 240H322" />
      <circle cx="58" cy="200" r="8" /><circle cx="342" cy="200" r="8" />
      <path d="M176 325V350H224V325M188 350V362H212V350" />
    </>
  ),
  "led-auto-bulbs": () => (
    <>
      <path d="M200 14V392" strokeDasharray="10 4 2 4" opacity=".35" />
      <path d="M150 76Q150 40 200 40T250 76V214H150Z" />
      <path d="M162 80Q162 52 200 52T238 80V214H162Z" opacity=".6" />
      <rect x="172" y="84" width="56" height="112" rx="3" />
      {range(94, 166, 24).map((y) => (
        <g key={y} fill={gold} stroke={gold}><rect x="180" y={y} width="16" height="16" /><rect x="204" y={y} width="16" height="16" /></g>
      ))}
      <path d="M140 214H260V236H140ZM150 236H250L244 332H156Z" />
      {range(168, 232, 16).map((x) => <path key={x} d={`M${x} 244V324`} opacity=".6" />)}
      <path d="M156 268H138V292H157M244 268H262V292H243" />
      <path d="M176 332V366M188 332V366M212 332V366M224 332V366" />
      <path d="M176 366H188M212 366H224" stroke={gold} strokeWidth="2" />
    </>
  ),
  "projector-lenses": (clip) => (
    <>
      <path d="M200 20V380M20 200H380" strokeDasharray="10 4 2 4" opacity=".35" />
      <path d="M88 76H312L332 96V304L312 324H88L68 304V96Z" />
      <circle cx="200" cy="200" r="112" /><circle cx="200" cy="200" r="98" opacity=".6" />
      <clipPath id={clip}><circle cx="200" cy="200" r="84" /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <path d="M110 206H186L204 190H290V290H110Z" fill={gold} stroke="none" />
        {[26, 46, 66].map((radius) => <circle key={radius} cx="200" cy="200" r={radius} opacity=".45" />)}
      </g>
      <circle cx="200" cy="200" r="84" />
      {[[92, 100], [308, 100], [92, 300], [308, 300]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="9" />)}
      {range(136, 264, 16).map((x) => <path key={x} d={`M${x} 324V350`} opacity=".6" />)}
      <path d="M128 350H272" />
    </>
  ),
  "offroad-lights": () => (
    <>
      <path d="M92 62H308Q326 62 326 80V262Q326 280 308 280H92Q74 280 74 262V80Q74 62 92 62Z" />
      <path d="M102 78H298Q310 78 310 90V252Q310 264 298 264H102Q90 264 90 252V90Q90 78 102 78Z" opacity=".6" />
      {[130, 212].flatMap((y) => [142, 200, 258].map((x) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="27" /><circle cx={x} cy={y} r="19" opacity=".6" />
          <rect x={x - 8} y={y - 8} width="16" height="16" fill={gold} stroke={gold} />
        </g>
      )))}
      <path d="M74 150H52V318H348V150H326M66 164V304H334V164" />
      <circle cx="59" cy="172" r="4" /><circle cx="341" cy="172" r="4" />
      <path d="M182 318V338H218V318M190 338V374H210V338M190 348H210M190 358H210" />
    </>
  ),
  "wiper-blades": () => (
    <>
      <path d="M36 318Q176 150 366 104" /><path d="M41 327Q182 161 369 115" />
      <path d="M46 337Q188 172 372 126" stroke={gold} strokeWidth="3" />
      <path d="M36 318L46 337M366 104L372 126" />
      <path d="M78 270Q176 158 320 112L326 120" opacity=".6" />
      <path d="M152 188L196 150Q206 142 218 146L240 156L226 178L170 210Z" />
      <path d="M180 172L206 152L222 160L196 182Z" />
      <path d="M204 158L120 60Q112 50 100 54L92 58M216 152L134 54Q122 38 102 44L88 50" />
    </>
  ),
  "floor-mats": (clip) => (
    <>
      <path d="M118 44H284Q310 44 312 70L322 318Q323 352 290 352H112Q80 352 79 320L76 214Q76 200 86 190Q98 178 97 160L94 68Q93 44 118 44Z" />
      <path d="M124 58H278Q297 58 298 76L308 316Q309 338 288 338H114Q94 338 93 318L90 218Q90 206 99 197Q112 184 111 164L108 74Q107 58 124 58Z" opacity=".6" />
      <clipPath id={clip}><path d="M128 70H274Q285 70 286 80L296 312Q297 326 284 326H118Q105 326 105 314L102 222Q102 212 110 204Q124 190 123 168L120 80Q120 70 128 70Z" /></clipPath>
      <g clipPath={`url(#${clip})`} opacity=".5">
        {range(-200, 400, 16).map((x) => <path key={x} d={`M${x} 60L${x + 280} 340M${x + 280} 60L${x} 340`} />)}
      </g>
      <rect x="138" y="214" width="122" height="92" rx="6" fill="var(--art-ground, var(--color-graphite))" stroke={gold} strokeWidth="2" />
      {range(226, 294, 11).map((y) => <path key={y} d={`M150 ${y}H248`} stroke={gold} />)}
      <circle cx="134" cy="332" r="7" /><circle cx="270" cy="332" r="7" />
    </>
  ),
  accessories: () => (
    <>
      <path d="M128 148H272V252H128Z" /><path d="M128 162H272M128 238H272" opacity=".6" />
      {range(144, 256, 14).map((x) => <path key={x} d={`M${x} 148V162M${x} 238V252`} opacity=".6" />)}
      <path d="M150 186H206V214H150Z" stroke={gold} strokeWidth="2" />
      <path d="M162 200H176M190 200H196M176 192V208L188 200ZM188 192V208" stroke={gold} />
      <circle cx="244" cy="200" r="9" />
      <path d="M108 176V224H128V176ZM272 176H292V224H272Z" />
      <path d="M108 190H84Q64 190 64 170V118M108 206H78Q50 206 50 178V118M108 198H81Q57 198 57 174V118" />
      <path d="M36 70H78V118H36ZM46 70V54M57 70V50M68 70V54M36 84H78" />
      <path d="M292 194H316Q336 194 336 214V282M292 210H310Q322 210 322 222V282" />
      <path d="M308 282H350V330H308ZM308 296H350M318 330V346M340 330V346" />
    </>
  ),
};

interface CategoryArtProps {
  category: CategorySlug;
  className?: string;
  /** Fixed size, needed when the drawing is nested inside another SVG. */
  size?: number;
}

export function CategoryArt({ category, className, size }: CategoryArtProps) {
  const clip = useId();
  return (
    <svg viewBox="0 0 400 400" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" className={className} aria-hidden>
      {drawings[category](clip)}
    </svg>
  );
}
