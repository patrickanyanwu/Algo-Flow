import { AlgorithmType } from "../../utils/types";

export type GraphNodeStatus =
  | "default"
  | "start"
  | "target"
  | "current"
  | "frontier"
  | "visited"
  | "path";

export type GraphEdgeStatus = "default" | "traversed" | "path";

export type GraphNodeData = {
  label: string;
  status: GraphNodeStatus;
};

export type GraphEdgeData = {
  status: GraphEdgeStatus;
  weight: number;
};

export type GraphPoint = {
  x: number;
  y: number;
};

export type GraphAlgorithmNode = {
  id: string;
  position: GraphPoint;
};

export type GraphAlgorithmEdge = {
  id: string;
  source: string;
  target: string;
  weight: number;
};

export type GraphAnimationFrame = {
  currentNodeId: string | null;
  visitedNodeIds: string[];
  frontierNodeIds: string[];
  traversedEdgeIds: string[];
};

export type GraphAlgorithmResult = {
  algorithm: AlgorithmType;
  frames: GraphAnimationFrame[];
  pathNodeIds: string[];
  pathEdgeIds: string[];
  pathCost: number;
  visitedNodeIds: string[];
  reachedTarget: boolean;
};
