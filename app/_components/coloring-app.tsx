"use client";

import { useMemo, useRef, useState } from "react";
import { FillContext, PICTURES, type PictureId } from "./pictures";

const RAINBOW = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6", "#8b5cf6", "#ec4899"];

const PALETTE: { color: string; name: string }[] = [
  { color: "#ef4444", name: "Red" },
  { color: "#f97316", name: "Orange" },
  { color: "#facc15", name: "Yellow" },
  { color: "#22c55e", name: "Green" },
  { color: "#86efac", name: "Mint" },
  { color: "#38bdf8", name: "Sky blue" },
  { color: "#2563eb", name: "Blue" },
  { color: "#8b5cf6", name: "Purple" },
  { color: "#d8b4fe", name: "Lavender" },
  { color: "#ec4899", name: "Pink" },
  { color: "#f9a8d4", name: "Light pink" },
  { color: "#fdba74", name: "Peach" },
  { color: "#a16207", name: "Brown" },
  { color: "#94a3b8", name: "Gray" },
  { color: "#334155", name: "Charcoal" },
  { color: "#ffffff", name: "White" },
];

const MAGIC = "magic";
const ERASER = "eraser";

type Fills = Record<string, string>;

export default function ColoringApp() {
  const [pictureId, setPictureId] = useState<PictureId>("unicorn");
  const [fillsByPicture, setFillsByPicture] = useState<Record<PictureId, Fills>>({
    unicorn: {},
    rainbow: {},
    house: {},
  });
  const [selected, setSelected] = useState<string>("#ec4899");
  const [history, setHistory] = useState<{ picture: PictureId; fills: Fills }[]>([]);
  const [pop, setPop] = useState({ id: "", n: 0 });
  const magicIndex = useRef(0);
  const svgRef = useRef<SVGSVGElement>(null);

  const picture = PICTURES.find((p) => p.id === pictureId)!;
  const fills = fillsByPicture[pictureId];

  const ctx = useMemo(
    () => ({
      fill: (id: string) => fills[id] ?? "#ffffff",
      onFill: (id: string) => {
        let color = selected;
        if (selected === ERASER) color = "#ffffff";
        if (selected === MAGIC) color = RAINBOW[magicIndex.current++ % RAINBOW.length];
        if ((fills[id] ?? "#ffffff") === color) return;
        setHistory((h) => [...h.slice(-49), { picture: pictureId, fills }]);
        setFillsByPicture((all) => ({ ...all, [pictureId]: { ...all[pictureId], [id]: color } }));
        setPop((p) => ({ id, n: p.n + 1 }));
      },
      pop,
    }),
    [fills, selected, pictureId, pop]
  );

  const undo = () => {
    const last = history[history.length - 1];
    if (!last) return;
    setHistory((h) => h.slice(0, -1));
    setFillsByPicture((all) => ({ ...all, [last.picture]: last.fills }));
    setPictureId(last.picture);
  };

  const clearAll = () => {
    if (Object.keys(fills).length === 0) return;
    setHistory((h) => [...h.slice(-49), { picture: pictureId, fills }]);
    setFillsByPicture((all) => ({ ...all, [pictureId]: {} }));
  };

  const savePng = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1600;
      canvas.height = 1200;
      const c = canvas.getContext("2d")!;
      c.fillStyle = "#ffffff";
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `my-${pictureId}-coloring.png`;
      a.click();
    };
    img.src = url;
  };

  const Picture = picture.Component;

  return (
    <div className="flex w-full max-w-4xl flex-col items-center gap-4">
      {/* picture tabs + actions */}
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {PICTURES.map((p) => (
            <button
              key={p.id}
              onClick={() => setPictureId(p.id)}
              className={`rounded-full px-4 py-2 text-lg font-bold shadow-sm transition-transform hover:scale-105 ${
                p.id === pictureId
                  ? "bg-violet-500 text-white shadow-md"
                  : "bg-white text-violet-700 ring-2 ring-violet-200"
              }`}
            >
              {p.emoji} {p.name}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <ToolButton onClick={undo} disabled={history.length === 0} label="Undo">
            ↩️ Undo
          </ToolButton>
          <ToolButton onClick={clearAll} label="Start over">
            🧽 Clear
          </ToolButton>
          <ToolButton onClick={savePng} label="Save picture">
            💾 Save
          </ToolButton>
        </div>
      </div>

      {/* the coloring picture */}
      <div className="w-full rounded-3xl border-4 border-white bg-white p-2 shadow-xl ring-4 ring-violet-200">
        <svg
          ref={svgRef}
          viewBox="0 0 800 600"
          width={800}
          height={600}
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full touch-manipulation select-none rounded-2xl"
        >
          <FillContext.Provider value={ctx}>
            <Picture />
          </FillContext.Provider>
        </svg>
      </div>

      {/* palette */}
      <div className="flex w-full flex-wrap items-center justify-center gap-2 rounded-3xl bg-white/80 p-3 shadow-lg ring-2 ring-pink-200">
        <Swatch
          title="Magic rainbow brush"
          selected={selected === MAGIC}
          onClick={() => setSelected(MAGIC)}
          style={{ background: "conic-gradient(#ef4444,#f97316,#facc15,#22c55e,#3b82f6,#8b5cf6,#ec4899,#ef4444)" }}
        >
          ✨
        </Swatch>
        {PALETTE.map((c) => (
          <Swatch
            key={c.color}
            title={c.name}
            selected={selected === c.color}
            onClick={() => setSelected(c.color)}
            style={{ background: c.color }}
          />
        ))}
        <Swatch
          title="Eraser"
          selected={selected === ERASER}
          onClick={() => setSelected(ERASER)}
          style={{ background: "repeating-linear-gradient(45deg,#fff 0 6px,#e5e7eb 6px 12px)" }}
        >
          🧼
        </Swatch>
      </div>
      <p className="text-center text-lg font-semibold text-violet-500">
        Pick a color, then tap the picture to fill it in! ✨ is a magic rainbow brush.
      </p>
    </div>
  );
}

function ToolButton({
  children,
  onClick,
  disabled,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="rounded-full bg-white px-4 py-2 text-lg font-bold text-violet-700 shadow-sm ring-2 ring-violet-200 transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
    >
      {children}
    </button>
  );
}

function Swatch({
  title,
  selected,
  onClick,
  style,
  children,
}: {
  title: string;
  selected: boolean;
  onClick: () => void;
  style: React.CSSProperties;
  children?: React.ReactNode;
}) {
  return (
    <button
      title={title}
      aria-label={title}
      aria-pressed={selected}
      onClick={onClick}
      style={style}
      className={`flex h-11 w-11 items-center justify-center rounded-full text-xl shadow transition-transform hover:scale-110 ${
        selected ? "scale-110 ring-4 ring-violet-500 ring-offset-2" : "ring-2 ring-black/10"
      }`}
    >
      {children}
    </button>
  );
}
