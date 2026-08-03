# AlgoFlow

AlgoFlow is an interactive pathfinding visualizer built to help people understand how graph search algorithms behave on a grid. It shows how algorithms explore, what they keep in memory, whether they guarantee the shortest path, and how the final route is formed.

Live app: https://algoflowio.com/

## What You Can Do

- Run pathfinding algorithms on a grid with animated traversal.
- Compare two algorithms side by side on the same wall layout.
- Step through an algorithm one move at a time in Single mode.
- Draw walls manually or generate mazes.
- Move the start and target tiles by dragging them.
- View stats for visited tiles, path length, target status, time complexity, and space complexity.
- Open algorithm explanations from the "How it works" button.
- Use the Guides modal to learn the color key, app controls, stats, and core graph terms.
- Send feedback from the in-app feedback modal.

## Modes

### Single Mode

Single mode focuses on one algorithm at a time. You can run it as a normal animation or switch to Step mode to move through the search manually with previous, next, and reset controls.

### Compare Mode

Compare mode runs Algorithm A and Algorithm B on matching grids. Walls and generated mazes are shared before running, then each algorithm animates independently so their behavior and results are easy to compare.

## Algorithms

| Algorithm | Shortest Path | Time Complexity | Space Complexity | How It Searches |
| --- | --- | --- | --- | --- |
| Breadth-First Search | Guaranteed | `O(V + E)` | `O(V)` | Explores outward in layers from the start. |
| Depth-First Search | Not guaranteed | `O(V + E)` | `O(V)` | Follows one branch deeply before backtracking. |
| Dijkstra | Guaranteed | `O((V + E) log V)` | `O(V)` | Expands the closest known tile first. |
| A* | Guaranteed | `O((V + E) log V)` | `O(V)` | Combines distance traveled with Manhattan distance to the target. |
| Greedy Best-First Search | Not guaranteed | `O((V + E) log V)` | `O(V)` | Chooses the tile that appears closest to the target. |

In the complexity labels, `V` means vertices, which are grid tiles in AlgoFlow. `E` means edges, which are possible moves between neighboring tiles.

## Maze Options

- **No Maze** clears the board.
- **Binary Tree** creates a fast randomized maze pattern.
- **Recursive Division** splits the board with walls and openings.
- **Random Select** picks one of the maze generators.
- **Manual walls** can be drawn directly on the grid.

## Color Key

- **Green**: start tile
- **Red**: target tile
- **Gray**: wall
- **Yellow**: current tile in Step mode
- **Purple**: frontier tile in Step mode
- **Cyan**: visited tile
- **Dark green**: final path

The in-app Guides modal gives fuller explanations for these terms, including frontier, parent links, and shortest-path guarantees.

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Formspree

## Local Development

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run lint checks:

```bash
npm run lint
```

Preview the production build:

```bash
npm run preview
```

## Acknowledgements

Thanks to TechPrep for tutorials that helped with the grid and algorithm foundations.
