type Point = readonly [number, number];

export type FigurePose = {
  head: Point;
  shoulder: Point;
  hip: Point;
  leftElbow: Point;
  leftHand: Point;
  rightElbow: Point;
  rightHand: Point;
  leftKnee: Point;
  leftFoot: Point;
  rightKnee: Point;
  rightFoot: Point;
};

type Part = 'head-front' | 'head-side' | 'torso-front' | 'torso-side' | 'torso-back'
  | 'upper-arm' | 'forearm' | 'thigh' | 'calf' | 'fist';

const partUrl = (part: Part) => `${import.meta.env.BASE_URL}brody-parts/${part}.webp`;
const angle = (a: Point, b: Point) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
const length = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const SUPINE = new Set(['bridge', 'bridgeUp', 'core', 'coreReach', 'deadBug',
  'deadBugReach', 'floorPress', 'floorPressUp', 'legPress', 'legPressDrive']);

/** Painted sprites derived from the homepage character, articulated on the guide's pose data. */
function Muscle({ part, from, to, width }: { part: Part; from: Point; to: Point; width: number }) {
  return (
    <g transform={`translate(${from[0]} ${from[1]}) rotate(${angle(from, to) - 90})`}>
      <image href={partUrl(part)} x={-width / 2} y={-2}
        width={width} height={length(from, to) + 4} preserveAspectRatio="none" />
    </g>
  );
}

function Arm({ shoulder, elbow, hand }: { shoulder: Point; elbow: Point; hand: Point }) {
  return (
    <g>
      <Muscle part="upper-arm" from={shoulder} to={elbow} width={10.2} />
      <Muscle part="forearm" from={elbow} to={hand} width={7.2} />
      <g transform={`translate(${hand[0]} ${hand[1]}) rotate(${angle(elbow, hand) - 90})`}>
        <image href={partUrl('fist')} x="-2.7" y="-2.6" width="5.4" height="6.2" preserveAspectRatio="none" />
      </g>
    </g>
  );
}

function Leg({ hip, knee, foot, toeDirection }: { hip: Point; knee: Point; foot: Point; toeDirection: number }) {
  return (
    <g>
      <Muscle part="thigh" from={hip} to={knee} width={11.7} />
      <Muscle part="calf" from={knee} to={foot} width={7.4} />
      <g transform={`translate(${foot[0]} ${foot[1]}) scale(${toeDirection} 1)`}>
        <path d="M-2.7-2.5Q0-3.6 2-1.8L6 .2Q8 .8 7.2 3H-3Z"
          fill="#262321" stroke="#171311" strokeWidth=".7" strokeLinejoin="round" />
        <path d="M-2.8 2.2H6.8" stroke="#68594c" strokeWidth=".7" />
        <path d="M1-1.5L3 .1M2-1.5L4 .1" stroke="#80766c" strokeWidth=".5" />
      </g>
    </g>
  );
}

export function BrodyFigure({ pose: p, poseName }: { pose: FigurePose; poseName: string }) {
  const spine = angle(p.shoulder, p.hip);
  const front = Math.abs(spine) > 72 && Math.abs(spine) < 108 && !SUPINE.has(poseName);
  const supine = SUPINE.has(poseName);
  const showBack = poseName === 'superman' || poseName === 'supermanLift';
  const mirrorSide = !supine && p.head[0] < p.hip[0];
  const [sx, sy] = p.shoulder;
  const [hx, hy] = p.hip;
  const shoulderSpread = front ? 11.4 : 1.5;
  const hipSpread = front ? 4.1 : 1;
  const leftShoulder: Point = [sx - shoulderSpread, sy + .5];
  const rightShoulder: Point = [sx + shoulderSpread, sy + .5];
  const leftHip: Point = [hx - hipSpread, hy];
  const rightHip: Point = [hx + hipSpread, hy];
  const toeDirection = (foot: Point, knee: Point, side: number) =>
    front ? side : Math.sign(foot[0] - knee[0]) || (mirrorSide ? -1 : 1);
  const torsoWidth = front ? 26 : 18;
  const headWidth = front ? 11.8 : 11.3;
  const headTurn = angle(p.head, p.shoulder) - 90;
  const neckLength = Math.max(1, length(p.head, p.shoulder));
  const headAnchor: Point = [
    p.head[0] + (sx - p.head[0]) * 4.2 / neckLength,
    p.head[1] + (sy - p.head[1]) * 4.2 / neckLength,
  ];

  return (
    <g className="brody-articulated-figure">
      <g opacity=".87">
        <Leg hip={rightHip} knee={p.rightKnee} foot={p.rightFoot}
          toeDirection={toeDirection(p.rightFoot, p.rightKnee, 1)} />
        <Arm shoulder={rightShoulder} elbow={p.rightElbow} hand={p.rightHand} />
      </g>
      <Leg hip={leftHip} knee={p.leftKnee} foot={p.leftFoot}
        toeDirection={toeDirection(p.leftFoot, p.leftKnee, -1)} />
      <path d={`M${p.head[0]} ${p.head[1]}L${sx} ${sy}`}
        stroke="#7e4127" strokeWidth="4.5" strokeLinecap="round" />
      <g transform={`translate(${sx} ${sy}) rotate(${spine - 90})`}>
        <g transform={!front && mirrorSide ? 'scale(-1 1)' : undefined}>
          <image href={partUrl(showBack ? 'torso-back' : front ? 'torso-front' : 'torso-side')}
            x={-torsoWidth / 2} y="-6" width={torsoWidth}
            height={length(p.shoulder, p.hip) + 14} preserveAspectRatio="none" />
        </g>
      </g>
      <Arm shoulder={leftShoulder} elbow={p.leftElbow} hand={p.leftHand} />
      <g transform={`translate(${headAnchor[0]} ${headAnchor[1]}) rotate(${headTurn})`}>
        <g transform={!front && mirrorSide ? 'scale(-1 1)' : undefined}>
          <image href={partUrl(front ? 'head-front' : 'head-side')}
            x={-headWidth / 2} y="-7.6" width={headWidth} height="15.1" preserveAspectRatio="none" />
        </g>
      </g>
    </g>
  );
}