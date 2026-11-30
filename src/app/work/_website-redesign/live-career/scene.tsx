import { memo, useId } from "react";
import { CARD } from "./source-card";

// Original map coordinates from site/lib/career-map/scene.ts and scene-markup.ts.
// Keeping all three layers in one coordinate space preserves the apprentice during the camera move.
const families = ["Carpentry", "Welding", "Electrical", "HVAC", "Maintenance"];
const familyColors = ["#6639ba", "#3c6dd0", "#1a7f52", "#0550ae", "#136061"];
const branches = [[-328,104],[-306,-64],[2,-233],[233,-262],[453,-222],[783,97]];
const apprentice = { x: 200, y: 130 };
const journey = { x: 390, y: -10 };
const connection = { x1: apprentice.x, y1: apprentice.y, x2: journey.x, y2: journey.y };
const secondary = [[420,-165],[555,-90],[590,5]];
const roleCard = { __html: CARD.inner() };

export function between(t: number, start: number, end: number) {
  const f = Math.min(1,Math.max(0,(t - start) / (end - start)));
  return f * f * (3 - 2 * f);
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const Lanes = memo(function Lanes() {
  const top = -316, bottom = 208, head = 44;
  return <>{families.map((name, c) => {
    const cx = 200 + (c-2)*196;
    return <g key={name}>
      <rect x={cx-91} y={top+head+8} width="182" height={bottom-top-head-8} rx="8" fill={familyColors[c]} opacity=".12"/>
      <rect x={cx-91} y={top} width="182" height={head} rx="8" fill={familyColors[c]}/>
      <text x={cx} y={top+30} textAnchor="middle" fill="#fff" fontSize="21" fontWeight="650">{name}</text>
      {[0,1,2].map((r) => c===2 && r===2 ? null : <circle key={r} cx={cx} cy={130+(r-2)*176} r="16" fill="#0f172a" stroke="#94a3b8" strokeWidth="3"/>)}
    </g>;
  })}</>;
});

const CardArt = memo(function CardArt() {
  return <svg className="jcm-original-card" viewBox={`${CARD.X-1} ${CARD.Y-1} ${CARD.W+2} ${CARD.H+2}`} aria-hidden="true">
    <g dangerouslySetInnerHTML={roleCard}/>
  </svg>;
});

export function Scene({ phase }: { phase: number }) {
  const id = useId().replaceAll(":","");
  const zoom = between(phase,.02,.73);
  const verify = between(phase,2.64,3.23);
  const fieldScale = mix(.395,1,zoom);
  const camera = `matrix(${mix(fieldScale,.8,verify)} 0 0 ${mix(fieldScale,.8,verify)} ${mix(200-200*fieldScale,-36,verify)} ${mix(mix(167.28,0,zoom),94.5,verify)})`;
  const card = between(phase,.77,1.16) * (1-between(phase,1.78,2.10));
  const fan = between(phase,1.97,2.48);
  const possibleConnection = between(phase, 2.10, 2.46);
  const verifiedStroke = between(phase,2.72,3.15);
  return <div className="jcm-art" aria-hidden="true">
    <svg className="jcm-map" viewBox="0 0 400 285" preserveAspectRatio="xMidYMid meet">
      <defs>
        <pattern id={id+"-dot"} width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".53" fill="#8297ae" opacity=".36"/></pattern>
        <radialGradient id={id+"-shade"}><stop offset="35%" stopColor="#0f172a" stopOpacity="0"/><stop offset="100%" stopColor="#0f172a" stopOpacity=".95"/></radialGradient>
      </defs>
      <rect width="400" height="285" fill={'url(#'+id+'-dot)'}/>
      <rect width="400" height="285" fill={'url(#'+id+'-shade)'}/>
      <g transform={camera}>
        <g opacity={1-between(phase,.03,.60)}><Lanes/></g>
        <g stroke="#8395a9" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="1.5 6">
          {branches.map(([x,y],i)=> {
            const extent=between(phase,1.94+i*.035,2.36+i*.03);
            return <line key={x} x1="200" y1="130" x2={mix(200,x,extent)} y2={mix(130,y,extent)} opacity={fan*(1-verify)*.82}/>;
          })}
          <line {...connection}
            x2={mix(apprentice.x, journey.x, possibleConnection)}
            y2={mix(apprentice.y, journey.y, possibleConnection)}
            opacity={fan * .82} />
          {secondary.map(([x,y],i)=>{
            const extent=between(phase,2.95+i*.03,3.26+i*.03);
            return <line key={x} x1={journey.x} y1={journey.y} x2={mix(journey.x,x,extent)} y2={mix(journey.y,y,extent)} opacity={extent*.72}/>;
          })}
        </g>
        <line {...connection} pathLength="1" stroke="#cbd5e1" strokeWidth="3.2"
          strokeDasharray="1 1" strokeDashoffset={1 - verifiedStroke} opacity={verifiedStroke > 0 ? 1 : 0} />
        <g opacity={1-card}>
          <circle cx={apprentice.x} cy={apprentice.y} r="16" fill="#4ac28c"/><circle cx={apprentice.x} cy={apprentice.y} r="10" fill="#0f172a"/>
          <text x="200" y="168" className="jcm-node-label" textAnchor="middle" fill="#6fddab" opacity={between(phase,.20,.62)}>Electrical Apprentice</text>
        </g>
        <g opacity={between(phase,2.91,3.16)}>
          <circle cx={journey.x} cy={journey.y} r="16" fill="#2da46e"/><circle cx={journey.x} cy={journey.y} r="10" fill="#0f172a"/>
          <text x="390" y="-34" className="jcm-node-label" textAnchor="middle" fill="#6fddab">Journey Electrician</text>
        </g>
      </g>
    </svg>
    <div className="jcm-detail-layer" style={{opacity:card,transform:`scale(${.08+.92*card})`,visibility:card===0?"hidden":"visible"}}>
      <CardArt/>
      <div className="jcm-phone-card">
        <div className="jcm-card-bar">Career Map · Riverton Workforce Center</div>
        <div className="jcm-card-data">
          <strong>Electrical Apprentice</strong>
          <dl><div><dt>Experience</dt><dd>Entry level</dd></div><div><dt>Education</dt><dd>Apprenticeship</dd></div><div><dt>Salary range</dt><dd>$43K – $63K</dd></div></dl>
          <small>U.S. illustration · 10th percentile to median</small>
        </div>
      </div>
    </div>
  </div>;
}
