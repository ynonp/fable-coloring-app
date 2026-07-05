"use client";

import { createContext, useContext } from "react";

export type FillContextValue = {
  fill: (id: string) => string;
  onFill: (id: string) => void;
  pop: { id: string; n: number };
};

export const FillContext = createContext<FillContextValue>({
  fill: () => "#ffffff",
  onFill: () => {},
  pop: { id: "", n: 0 },
});

const OUTLINE = "#4b3869";

/** A colorable region of a picture. */
function R({ id, d, sw = 4, noPop = false }: { id: string; d: string; sw?: number; noPop?: boolean }) {
  const { fill, onFill, pop } = useContext(FillContext);
  const popping = !noPop && pop.id === id;
  return (
    <path
      key={popping ? `pop-${pop.n}` : "still"}
      d={d}
      fill={fill(id)}
      stroke={OUTLINE}
      strokeWidth={sw}
      strokeLinejoin="round"
      className={`region${popping ? " region-pop" : ""}`}
      onPointerDown={() => onFill(id)}
    />
  );
}

/** Non-colorable line detail (eyes, smiles, stems...). */
function D({ d, sw = 3.5, fill = "none" }: { d: string; sw?: number; fill?: string }) {
  return (
    <path
      d={d}
      fill={fill}
      stroke={fill === "none" ? OUTLINE : "none"}
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      pointerEvents="none"
    />
  );
}

// ---- shape path helpers ----

const circlePath = (cx: number, cy: number, r: number) =>
  `M ${cx + r} ${cy} a ${r} ${r} 0 1 1 ${-2 * r} 0 a ${r} ${r} 0 1 1 ${2 * r} 0 Z`;

const ellipsePath = (cx: number, cy: number, rx: number, ry: number) =>
  `M ${cx + rx} ${cy} a ${rx} ${ry} 0 1 1 ${-2 * rx} 0 a ${rx} ${ry} 0 1 1 ${2 * rx} 0 Z`;

const roundedLegPath = (cx: number, top: number, bottom: number, w = 30, r = 12) => {
  const x = cx - w / 2;
  return `M ${x} ${top} h ${w} v ${bottom - top - r} a ${r} ${r} 0 0 1 ${-r} ${r} h ${-(w - 2 * r)} a ${r} ${r} 0 0 1 ${-r} ${-r} Z`;
};

const rainbowBandPath = (cx: number, cy: number, ro: number, ri: number) =>
  `M ${cx - ro} ${cy} A ${ro} ${ro} 0 0 1 ${cx + ro} ${cy} L ${cx + ri} ${cy} A ${ri} ${ri} 0 0 0 ${cx - ri} ${cy} Z`;

const starPath = (cx: number, cy: number, r: number) => {
  const pts: string[] = [];
  for (let k = 0; k < 10; k++) {
    const rad = k % 2 === 0 ? r : r * 0.45;
    const a = (-90 + k * 36) * (Math.PI / 180);
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} Z`;
};

const heartPath = (cx: number, cy: number, s: number) =>
  `M ${cx} ${cy + 14 * s} C ${cx - 20 * s} ${cy - 2 * s} ${cx - 10 * s} ${cy - 18 * s} ${cx} ${cy - 8 * s} C ${cx + 10 * s} ${cy - 18 * s} ${cx + 20 * s} ${cy - 2 * s} ${cx} ${cy + 14 * s} Z`;

const cloudPath = (cx: number, cy: number, s: number) =>
  `M ${cx - 75 * s} ${cy + 20 * s}` +
  ` A ${22 * s} ${22 * s} 0 0 1 ${cx - 45 * s} ${cy - 15 * s}` +
  ` A ${28 * s} ${28 * s} 0 0 1 ${cx + 5 * s} ${cy - 35 * s}` +
  ` A ${26 * s} ${26 * s} 0 0 1 ${cx + 55 * s} ${cy - 12 * s}` +
  ` A ${20 * s} ${20 * s} 0 0 1 ${cx + 75 * s} ${cy + 20 * s} Z`;

const sunRaysPath = (cx: number, cy: number, rIn: number, rOut: number, n = 8) => {
  const parts: string[] = [];
  for (let k = 0; k < n; k++) {
    const a = (k * 360) / n;
    const tip = a * (Math.PI / 180);
    const b1 = (a - 9) * (Math.PI / 180);
    const b2 = (a + 9) * (Math.PI / 180);
    parts.push(
      `M ${(cx + rIn * Math.cos(b1)).toFixed(1)} ${(cy + rIn * Math.sin(b1)).toFixed(1)}` +
        ` L ${(cx + rOut * Math.cos(tip)).toFixed(1)} ${(cy + rOut * Math.sin(tip)).toFixed(1)}` +
        ` L ${(cx + rIn * Math.cos(b2)).toFixed(1)} ${(cy + rIn * Math.sin(b2)).toFixed(1)} Z`
    );
  }
  return parts.join(" ");
};

const flowerPetalsPath = (cx: number, cy: number) => {
  const parts: string[] = [];
  for (let k = 0; k < 5; k++) {
    const a = (-90 + k * 72) * (Math.PI / 180);
    parts.push(circlePath(cx + 14 * Math.cos(a), cy + 14 * Math.sin(a), 10));
  }
  return parts.join(" ");
};

const flower = (key: string, cx: number, cy: number) => (
  <g key={key}>
    <D d={`M ${cx} ${cy + 18} q -4 20 0 38`} sw={4} />
    <R id={`${key}-petals`} d={flowerPetalsPath(cx, cy)} sw={3} />
    <R id={`${key}-center`} d={circlePath(cx, cy, 8)} sw={3} />
  </g>
);

// ---- pictures ----

export function UnicornPicture() {
  return (
    <>
      {/* sky + backdrop */}
      <R id="sky" d="M 0 0 H 800 V 600 H 0 Z" noPop />
      <R id="rb-1" d={rainbowBandPath(650, 210, 150, 124)} sw={3} />
      <R id="rb-2" d={rainbowBandPath(650, 210, 124, 98)} sw={3} />
      <R id="rb-3" d={rainbowBandPath(650, 210, 98, 72)} sw={3} />
      <R id="rb-4" d={rainbowBandPath(650, 210, 72, 46)} sw={3} />
      <R id="sun-rays" d={sunRaysPath(90, 90, 52, 80)} sw={3} />
      <R id="sun" d={circlePath(90, 90, 42)} />
      <R id="cloud-l" d={cloudPath(505, 212, 0.7)} />
      <R id="cloud-r" d={cloudPath(788, 216, 0.75)} />
      <R id="star-1" d={starPath(150, 260, 18)} sw={3} />
      <R id="star-2" d={starPath(222, 360, 14)} sw={3} />
      <R id="star-3" d={starPath(745, 400, 16)} sw={3} />
      <R id="heart-1" d={heartPath(180, 158, 1.2)} sw={3} />
      {/* ground */}
      <R id="grass" d="M 0 480 C 200 452 350 482 500 472 C 650 464 750 480 800 470 L 800 600 L 0 600 Z" noPop />
      {flower("flower-1", 95, 522)}
      {flower("flower-2", 730, 540)}
      {/* unicorn — back to front */}
      <R id="tail-1" d={ellipsePath(612, 335, 24, 34)} />
      <R id="tail-2" d={ellipsePath(634, 382, 21, 30)} />
      <R id="tail-3" d={ellipsePath(616, 428, 19, 26)} />
      <R id="leg-1" d={roundedLegPath(400, 395, 508)} />
      <R id="leg-2" d={roundedLegPath(450, 395, 508)} />
      <R id="leg-3" d={roundedLegPath(535, 395, 508)} />
      <R id="leg-4" d={roundedLegPath(582, 395, 508)} />
      <R id="hoof-1" d={roundedLegPath(400, 500, 526, 30, 8)} sw={3.5} />
      <R id="hoof-2" d={roundedLegPath(450, 500, 526, 30, 8)} sw={3.5} />
      <R id="hoof-3" d={roundedLegPath(535, 500, 526, 30, 8)} sw={3.5} />
      <R id="hoof-4" d={roundedLegPath(582, 500, 526, 30, 8)} sw={3.5} />
      <R id="body" d={ellipsePath(490, 375, 115, 70)} />
      <R id="neck" d="M 385 370 C 362 300 348 262 332 228 L 402 212 C 418 268 430 310 452 342 Z" />
      <R id="mane-3" d={ellipsePath(452, 300, 33, 28)} />
      <R id="mane-2" d={ellipsePath(425, 248, 31, 26)} />
      <R id="mane-1" d={ellipsePath(398, 198, 29, 24)} />
      <R id="ear" d="M 352 175 L 362 122 L 388 165 Z" />
      <R id="horn" d="M 310 172 L 290 82 L 340 162 Z" />
      <D d="M 303 141 L 326 134 M 297 114 L 313 108" sw={3} />
      <R id="head" d={ellipsePath(332, 205, 46, 42)} />
      <R id="forelock" d={ellipsePath(347, 155, 24, 15)} sw={3.5} />
      <R id="muzzle" d={ellipsePath(285, 222, 27, 21)} sw={3.5} />
      <D d={circlePath(274, 226, 3.5)} fill={OUTLINE} />
      <D d="M 286 237 Q 296 244 306 238" sw={3} />
      {/* happy closed eye + lashes */}
      <D d="M 318 197 Q 331 209 345 197" sw={4.5} />
      <D d="M 317 196 L 309 202 M 346 196 L 353 191" sw={3} />
      <R id="cheek" d={circlePath(357, 228, 9)} sw={3} />
    </>
  );
}

export function RainbowPicture() {
  return (
    <>
      <R id="sky" d="M 0 0 H 800 V 600 H 0 Z" noPop />
      <R id="sun" d={circlePath(400, 88, 46)} />
      <R id="sun-rays" d={sunRaysPath(400, 88, 56, 84)} sw={3} />
      <R id="rb-1" d={rainbowBandPath(400, 470, 320, 290)} />
      <R id="rb-2" d={rainbowBandPath(400, 470, 290, 260)} />
      <R id="rb-3" d={rainbowBandPath(400, 470, 260, 230)} />
      <R id="rb-4" d={rainbowBandPath(400, 470, 230, 200)} />
      <R id="rb-5" d={rainbowBandPath(400, 470, 200, 170)} />
      <R id="rb-6" d={rainbowBandPath(400, 470, 170, 140)} />
      <R id="cloud-l" d={cloudPath(115, 105, 0.85)} />
      <R id="cloud-r" d={cloudPath(685, 95, 0.9)} />
      <R id="heart-l" d={heartPath(165, 300, 1.5)} sw={3} />
      <R id="heart-r" d={heartPath(635, 300, 1.5)} sw={3} />
      <R id="star-l" d={starPath(70, 210, 18)} sw={3} />
      <R id="star-r" d={starPath(732, 215, 18)} sw={3} />
      {/* butterfly under the arch */}
      <R id="bf-wing-tl" d={ellipsePath(378, 375, 17, 21)} sw={3} />
      <R id="bf-wing-tr" d={ellipsePath(422, 375, 17, 21)} sw={3} />
      <R id="bf-wing-bl" d={circlePath(384, 407, 12)} sw={3} />
      <R id="bf-wing-br" d={circlePath(416, 407, 12)} sw={3} />
      <R id="bf-body" d={ellipsePath(400, 392, 7, 24)} sw={3} />
      <D d="M 396 370 Q 390 356 382 352 M 404 370 Q 410 356 418 352" sw={3} />
      {/* ground */}
      <R id="grass" d="M 0 475 C 180 455 320 480 460 470 C 620 462 720 480 800 468 L 800 600 L 0 600 Z" noPop />
      {flower("flower-1", 110, 535)}
      {flower("flower-2", 395, 548)}
      {flower("flower-3", 692, 530)}
    </>
  );
}

export function HousePicture() {
  return (
    <>
      <R id="sky" d="M 0 0 H 800 V 600 H 0 Z" noPop />
      <R id="sun" d={circlePath(120, 95, 52)} />
      <R id="sun-rays" d={sunRaysPath(120, 95, 62, 92)} sw={3} />
      <R id="cloud-l" d={cloudPath(285, 105, 0.78)} />
      <R id="cloud-r" d={cloudPath(645, 120, 0.82)} />
      <R id="grass" d="M 0 430 C 190 410 335 438 470 426 C 625 414 730 434 800 420 L 800 600 L 0 600 Z" noPop />
      <R id="path" d="M 336 600 L 474 600 L 445 460 L 365 460 Z" />
      <R id="roof" d="M 236 286 L 400 160 L 564 286 L 546 312 L 254 312 Z" />
      <R id="house-body" d="M 270 286 H 530 V 478 H 270 Z" />
      <R id="door" d="M 360 372 H 440 V 478 H 360 Z" />
      <R id="doorknob" d={circlePath(426, 429, 6)} sw={3} />
      <R id="window-l" d="M 302 332 H 372 V 402 H 302 Z" />
      <R id="window-r" d="M 428 332 H 498 V 402 H 428 Z" />
      <D d="M 337 332 V 402 M 302 367 H 372 M 463 332 V 402 M 428 367 H 498" sw={3} />
      {flower("flower-1", 120, 528)}
      {flower("flower-2", 682, 532)}
    </>
  );
}

export const PICTURES = [
  { id: "unicorn", name: "Unicorn", emoji: "🦄", Component: UnicornPicture },
  { id: "rainbow", name: "Rainbow", emoji: "🌈", Component: RainbowPicture },
  { id: "house", name: "House", emoji: "🏠", Component: HousePicture },
] as const;

export type PictureId = (typeof PICTURES)[number]["id"];
