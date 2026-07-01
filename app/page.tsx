import ColoringApp from "./_components/coloring-app";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center gap-4 bg-gradient-to-b from-sky-100 via-fuchsia-50 to-rose-100 px-4 py-8 font-display">
      <header className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          <span className="bg-gradient-to-r from-red-500 via-amber-400 via-green-500 via-sky-500 to-violet-500 bg-clip-text text-transparent">
            Rainbow Unicorn Coloring
          </span>{" "}
          <span aria-hidden>🌈🦄</span>
        </h1>
      </header>
      <ColoringApp />
    </div>
  );
}
