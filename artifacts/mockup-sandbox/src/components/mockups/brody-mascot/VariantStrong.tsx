import { useState, type CSSProperties } from 'react';
import './_group.css';
import './variant-strong.css';

type Pose = 'wave' | 'cheer' | 'rest';

type BrodyProps = {
  className?: string;
  pose?: Pose;
  style?: CSSProperties;
};

function BrodyStrong({ className = '', pose = 'wave', style }: BrodyProps) {
  const rightArm = {
    wave: (
      <>
        <path d="M246 177C271 168 286 143 290 119L293 91C294 80 305 76 312 82C318 87 315 97 313 105L322 94C331 84 339 93 333 104L319 129C315 163 296 195 265 208L244 210Z" />
        <path d="M311 104L319 88M321 107L330 91" className="strong-finger" />
      </>
    ),
    cheer: (
      <>
        <path d="M246 179C272 170 287 146 292 121L301 92C304 82 315 80 321 87C326 93 320 104 316 113L325 103C334 95 341 104 335 114L321 138C315 173 295 200 263 210L244 209Z" />
      </>
    ),
    rest: <path d="M246 177C278 181 294 204 309 223L326 250C332 261 325 272 315 269C305 267 299 254 290 243L263 224L241 212Z" />,
  }[pose];

  const leftArm = pose === 'rest'
    ? <path d="M109 178C79 183 63 204 48 224L32 250C25 262 32 272 42 269C52 267 59 254 68 243L95 224L116 211Z" />
    : <path d="M108 177C81 169 64 188 51 209L31 236C23 247 28 258 39 257C49 256 56 243 64 233L94 211L116 207Z" />;

  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 360 430"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Brody, your friendly brown-skinned workout coach"
    >
      <ellipse cx="180" cy="405" rx="115" ry="13" fill="#21130C" opacity=".16" />

      {/* Strong stance and trainers */}
      <path d="M131 326L115 375C111 389 118 395 133 393L158 388L174 333Z" fill="#724027" stroke="#44271D" strokeWidth="5" strokeLinejoin="round" />
      <path d="M218 329L239 376C245 389 257 393 269 386L283 377L256 321Z" fill="#724027" stroke="#44271D" strokeWidth="5" strokeLinejoin="round" />
      <path d="M115 375C101 374 91 382 87 392C84 400 96 403 115 399L146 393C158 390 158 383 151 377L115 375ZM240 376C232 383 237 393 253 398L280 404C299 407 308 400 303 393C298 384 289 380 277 378L240 376Z" fill="#302522" stroke="#211814" strokeWidth="4" strokeLinejoin="round" />

      {/* Arms sit behind the singlet; generous upper-arm mass and clear forearm taper */}
      <g className="strong-arm" fill="#A9673D" stroke="#5D311F" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
        {leftArm}
        {rightArm}
      </g>
      <g className="strong-arm-detail" fill="none" stroke="#C98253" strokeWidth="3.5" strokeLinecap="round">
        <path d="M52 221C61 211 70 205 81 202M276 190C285 184 291 176 297 166" />
        {pose === 'rest' && <path d="M51 238C61 229 69 223 78 220M281 239C291 244 297 250 302 257" />}
      </g>

      {/* Broad chest with a clean athletic taper */}
      <path d="M105 191C124 176 148 174 180 175C212 174 237 178 255 194L270 309C249 330 218 344 180 345C143 344 111 331 90 309L105 191Z" fill="#EEC267" stroke="#65402B" strokeWidth="6" strokeLinejoin="round" />
      <path d="M111 203C130 193 149 191 163 193L180 209L197 193C214 191 233 194 249 204" stroke="#D69A49" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M117 224C137 234 157 239 180 240C203 239 225 234 243 224" stroke="#B57638" strokeWidth="4" strokeLinecap="round" />
      <path d="M165 251L180 263L195 251" stroke="#9F632F" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M145 276C157 281 168 283 180 283C192 283 203 281 215 276" stroke="#D69A49" strokeWidth="3" strokeLinecap="round" opacity=".8" />
      <path d="M148 179L146 195C150 210 207 212 213 193L209 177" fill="#965937" stroke="#5D311F" strokeWidth="5" />

      {/* Head, sharper silhouette, warm expression */}
      <path d="M93 91C82 57 98 24 130 18C145 4 173 2 195 12C228 12 253 38 257 70L251 122L231 155L116 154L96 126Z" fill="#30201B" stroke="#241814" strokeWidth="6" strokeLinejoin="round" />
      <path d="M99 95C86 83 75 91 79 108C82 123 92 131 105 128L99 95ZM247 94C260 84 269 94 264 110C260 124 251 131 239 128L247 94Z" fill="#A9673D" stroke="#5D311F" strokeWidth="5" />
      <path d="M99 81C100 43 124 29 163 29C208 28 245 49 246 87L240 131C234 164 211 186 180 190C147 188 119 169 108 140L99 81Z" fill="#A9673D" stroke="#5D311F" strokeWidth="6" strokeLinejoin="round" />
      <path d="M99 88C96 62 107 40 129 32C145 26 158 30 170 39C188 52 211 51 230 62C238 68 242 77 246 87C251 49 223 19 188 17C148 8 111 27 96 54C88 67 88 81 99 88Z" fill="#30201B" />
      <path d="M103 49C119 31 141 27 160 35M206 31C224 37 237 52 242 68" stroke="#4D3026" strokeWidth="5" strokeLinecap="round" />
      <path d="M112 103C123 95 136 96 145 103M194 102C205 94 219 95 228 103" stroke="#4A2A20" strokeWidth="7" strokeLinecap="round" />
      <path d="M112 100C124 96 135 97 145 102M194 101C205 96 217 97 228 102" stroke="#30201B" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="129" cy="116" rx="5" ry="7" fill="#2B1B17" />
      <ellipse cx="211" cy="115" rx="5" ry="7" fill="#2B1B17" />
      <path d="M171 114L164 137C168 142 176 143 181 138" stroke="#784427" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M146 157C158 168 181 170 195 156" stroke="#4B241D" strokeWidth="5" strokeLinecap="round" />
      <path d="M158 160C167 165 179 165 187 160" stroke="#D58A5E" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="117" cy="141" rx="13" ry="7" fill="#CB7951" opacity=".65" />
      <ellipse cx="222" cy="140" rx="13" ry="7" fill="#CB7951" opacity=".65" />
    </svg>
  );
}

const poses: { key: Pose; label: string }[] = [
  { key: 'wave', label: 'Wave' },
  { key: 'cheer', label: 'Cheer' },
  { key: 'rest', label: 'Rest' },
];

export function VariantStrong({ className = '', pose: startingPose = 'wave', style }: BrodyProps = {}) {
  const [pose, setPose] = useState<Pose>(startingPose);

  return (
    <main className="brody-strong-preview">
      <section className="brody-strong-card" aria-label="Brody strong mascot variant">
        <header className="brody-strong-heading">
          <span className="brody-strong-kicker">BROWN BRO FITNESS</span>
          <span className="brody-strong-mark" aria-hidden="true">BB</span>
        </header>
        <div className="brody-strong-stage">
          <span className="brody-strong-orbit brody-strong-orbit-one" aria-hidden="true" />
          <span className="brody-strong-orbit brody-strong-orbit-two" aria-hidden="true" />
          <BrodyStrong className={`brody-strong-mascot ${className}`} pose={pose} style={style} />
          <span className="brody-strong-caption" aria-live="polite">
            {pose === 'wave' ? 'Good to see you.' : pose === 'cheer' ? 'That’s the spirit.' : 'Catch your breath.'}
          </span>
        </div>
        <footer className="brody-strong-footer">
          <div className="brody-strong-coach">
            <span className="brody-strong-coach-name">Brody</span>
            <span className="brody-strong-coach-role">Your workout coach</span>
          </div>
          <div className="brody-strong-poses" role="group" aria-label="Choose Brody's pose">
            {poses.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className={`brody-strong-pose${pose === key ? ' is-active' : ''}`}
                aria-pressed={pose === key}
                onClick={() => setPose(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </footer>
      </section>
    </main>
  );
}