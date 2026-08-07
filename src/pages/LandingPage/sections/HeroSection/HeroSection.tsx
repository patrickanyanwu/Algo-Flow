import { Link } from "react-router-dom";
import { BsArrowRight, BsDiagram3 } from "react-icons/bs";
import { Panel } from "../../../../components/ui";
import { PreviewGrid } from "./components/PreviewGrid/PreviewGrid";

export function HeroSection() {
  return (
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
            to="/visualiser/grid"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[rgb(var(--color-accent))] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-sky-950/10 transition hover:bg-[rgb(var(--color-accent-strong))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/40"
          >
            Launch Grid
            <BsArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/visualiser/graph"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] px-5 py-3 text-sm font-bold text-[rgb(var(--color-text))] transition hover:bg-[rgb(var(--color-surface-raised))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/40"
          >
            Build a Graph
            <BsDiagram3 className="h-4 w-4" />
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
        <PreviewGrid />
      </Panel>
    </section>
  );
}
