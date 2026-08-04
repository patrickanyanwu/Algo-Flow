import { Link } from "react-router-dom";
import {
  BsArrowRight,
  BsBarChart,
  BsGrid3X3Gap,
  BsLayers,
} from "react-icons/bs";
import { ThemeToggle } from "./ThemeToggle";
import { Panel } from "./ui";

const FEATURES = [
  {
    icon: <BsGrid3X3Gap className="h-5 w-5" />,
    title: "Animate the search",
    copy: "Watch visited tiles, frontier growth, and the final path form on a live grid.",
  },
  {
    icon: <BsLayers className="h-5 w-5" />,
    title: "Compare algorithms",
    copy: "Run two algorithms on the same board to see different strategies side by side.",
  },
  {
    icon: <BsBarChart className="h-5 w-5" />,
    title: "Learn the tradeoffs",
    copy: "See path guarantees, target status, complexity, and step-by-step explanations.",
  },
];

export function LandingPage() {
  return (
    <main className="min-h-dvh overflow-hidden bg-[rgb(var(--color-app))] px-4 py-5 text-[rgb(var(--color-text))] sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100dvh-2.5rem)] max-w-7xl flex-col">
        <header className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/40"
          >
            <img
              src="/Allgoflow-logo.png"
              alt="AlgoFlow"
              className="h-10 w-10 rounded-md object-cover"
            />
            <span className="app-heading hidden text-lg font-bold sm:inline">
              AlgoFlow
            </span>
          </Link>
          <ThemeToggle />
        </header>

        <section className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(34rem,1.1fr)] lg:py-14">
          <div className="max-w-2xl">
            <p className="app-heading text-sm font-semibold uppercase text-[rgb(var(--color-accent))]">
              Graph algorithms, made visible
            </p>
            <h1 className="app-heading mt-4 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              A modern workbench for understanding pathfinding.
            </h1>
            <p className="app-muted mt-5 max-w-xl text-base leading-8 sm:text-lg">
              Explore BFS, DFS, Dijkstra, A*, and Greedy search with animation,
              comparison, step mode, mazes, and teaching-focused stats.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/visualizer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[rgb(var(--color-accent))] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-sky-950/10 transition hover:bg-[rgb(var(--color-accent-strong))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/40"
              >
                Launch Visualizer
                <BsArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex min-h-12 items-center justify-center rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] px-5 py-3 text-sm font-bold text-[rgb(var(--color-text))] transition hover:bg-[rgb(var(--color-surface-raised))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/40"
              >
                See what it teaches
              </a>
            </div>
          </div>

          <Panel className="relative overflow-hidden p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="app-subtle text-xs font-semibold uppercase">
                  Workbench Preview
                </p>
                <h2 className="app-heading mt-1 text-lg font-bold">
                  A* searching a maze
                </h2>
              </div>
              <span className="rounded-full bg-[rgb(var(--color-success))]/15 px-3 py-1 text-xs font-bold text-[rgb(var(--color-success))]">
                Shortest path
              </span>
            </div>
            <div className="grid aspect-[1.35] grid-cols-12 gap-1 rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] p-3">
              {Array.from({ length: 96 }).map((_, index) => {
                const isWall = [14, 15, 16, 28, 40, 52, 64, 65, 66, 67].includes(index);
                const isVisited = index > 18 && index < 74 && index % 3 !== 0;
                const isPath = [13, 25, 37, 49, 61, 73, 74, 75, 76].includes(index);
                const isStart = index === 12;
                const isTarget = index === 77;
                const className = isStart
                  ? "bg-[rgb(var(--tile-start))]"
                  : isTarget
                    ? "bg-[rgb(var(--tile-target))]"
                    : isPath
                      ? "bg-[rgb(var(--tile-path))]"
                      : isWall
                        ? "bg-[rgb(var(--tile-wall))]"
                        : isVisited
                          ? "bg-[rgb(var(--tile-visited))]"
                          : "bg-[rgb(var(--tile-empty))]";

                return (
                  <span
                    key={index}
                    className={`rounded-sm border border-[rgb(var(--tile-border))] ${className}`}
                  />
                );
              })}
            </div>
          </Panel>
        </section>

        <section id="features" className="grid gap-3 pb-8 md:grid-cols-3">
          {FEATURES.map((feature) => (
            <Panel key={feature.title} className="p-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-md bg-[rgb(var(--color-accent))]/15 text-[rgb(var(--color-accent))]">
                {feature.icon}
              </div>
              <h3 className="app-heading mt-4 text-base font-bold">
                {feature.title}
              </h3>
              <p className="app-muted mt-2 text-sm leading-6">{feature.copy}</p>
            </Panel>
          ))}
        </section>
      </div>
    </main>
  );
}
