import { CategoryArt } from "./category-art";

/**
 * Ray diagram of a parabolic reflector with the LED at its focal point. Every
 * ray leaving the focus reflects parallel to the axis, which is the whole case
 * for putting the chips where the filament was.
 */
const AXIS = 320;
const VERTEX = 300;
const FOCAL = 112;
const FOCUS = VERTEX + FOCAL;
const curveX = (offset: number) => VERTEX + (offset * offset) / (4 * FOCAL);

const offsets = [60, 92, 124, 156, 188, 220, 252].flatMap((offset) => [-offset, offset]);
const reflector = Array.from({ length: 57 }, (_, index) => -280 + index * 10)
  .map((offset, index) => `${index === 0 ? "M" : "L"}${curveX(offset).toFixed(1)} ${AXIS + offset}`)
  .join("");

export function HeadlampDiagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 900 640" preserveAspectRatio="xMidYMid slice" fill="none" className={className} aria-hidden>
      <path d={`M0 ${AXIS}H900`} stroke="white" strokeOpacity=".25" strokeDasharray="12 5 2 5" />
      <g stroke="var(--color-gold)" strokeWidth="1.25">
        {offsets.map((offset) => {
          const x = curveX(offset).toFixed(1);
          return <path key={offset} d={`M${FOCUS} ${AXIS}L${x} ${AXIS + offset}H900`} strokeOpacity={0.9 - Math.abs(offset) / 420} />;
        })}
      </g>
      <path d={reflector} stroke="white" strokeWidth="3" />
      <path d={reflector} stroke="white" strokeOpacity=".4" transform="translate(-12 0)" />
      <path d="M740 44Q792 320 740 596M750 44Q803 320 750 596" stroke="white" strokeOpacity=".55" strokeWidth="1.5" />
      <path d={`M${curveX(-280)} 40L740 44M${curveX(280)} 600L740 596`} stroke="white" strokeOpacity=".4" />
      <g transform={`translate(${FOCUS} ${AXIS}) rotate(90) scale(.92) translate(-200 -92)`}>
        <g className="text-white"><CategoryArt category="led-headlights" size={400} /></g>
      </g>
      <g className="hidden md:block" fontFamily="var(--font-plex-mono)" fontSize="13" fill="var(--color-muted-dark)">
        <path d={`M${FOCUS} ${AXIS - 12}V118`} stroke="white" strokeOpacity=".5" />
        <rect x={FOCUS + 2} y="92" width="168" height="24" fill="var(--color-graphite)" />
        <text x={FOCUS + 8} y="109" fill="white">LED at focal point</text>
        <rect x="556" y="566" width="120" height="24" fill="var(--color-graphite)" />
        <text x="562" y="583">Parallel beam</text>
      </g>
    </svg>
  );
}
