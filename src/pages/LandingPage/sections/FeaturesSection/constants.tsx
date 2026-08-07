import { BsBarChart, BsGrid3X3Gap, BsLayers } from "react-icons/bs";
import { Feature } from "./types";

export const FEATURES: Feature[] = [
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
