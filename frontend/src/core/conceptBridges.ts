import { MAP_EDGES } from "./curriculumGraph";

export interface CuratedBridgeSide {
  heading: string;
  detail: string;
  tab: string;
}

export interface CuratedBridge {
  id: string;
  factoryA: string;
  factoryB: string;
  title: string;
  tagline: string;
  sharedPattern: string;
  sharedFormula: string;
  inA: CuratedBridgeSide;
  inB: CuratedBridgeSide;
  thoughtExperiment: string;
}

import { CURATED_BRIDGES } from "./conceptBridgesData";
export { CURATED_BRIDGES };

export interface NormalizedCuratedMatch {
  bridge: CuratedBridge;
  swapped: boolean;
  sideA: CuratedBridgeSide;
  sideB: CuratedBridgeSide;
}

export function findCuratedBridge(a: string, b: string): NormalizedCuratedMatch | null {
  if (!a || !b || a === b) return null;
  for (const bridge of CURATED_BRIDGES) {
    if (bridge.factoryA === a && bridge.factoryB === b) {
      return { bridge, swapped: false, sideA: bridge.inA, sideB: bridge.inB };
    }
    if (bridge.factoryA === b && bridge.factoryB === a) {
      return { bridge, swapped: true, sideA: bridge.inB, sideB: bridge.inA };
    }
  }
  return null;
}

export function findShortestBridgePath(
  a: string,
  b: string
): { nodeIds: string[]; edgeWhys: string[] } {
  if (!a || !b || a === b) return { nodeIds: a ? [a] : [], edgeWhys: [] };

  const adj = new Map<string, { neighbor: string; why: string }[]>();
  for (const edge of MAP_EDGES) {
    if (!adj.has(edge.from)) adj.set(edge.from, []);
    if (!adj.has(edge.to)) adj.set(edge.to, []);
    adj.get(edge.from)!.push({ neighbor: edge.to, why: edge.why });
    adj.get(edge.to)!.push({ neighbor: edge.from, why: edge.why });
  }

  const visited = new Set<string>([a]);
  const parent = new Map<string, { prev: string; why: string }>();
  const queue: string[] = [a];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur === b) {
      const nodeIds: string[] = [];
      const edgeWhys: string[] = [];
      let trace = b;
      while (trace !== a) {
        nodeIds.unshift(trace);
        const step = parent.get(trace);
        if (!step) break;
        edgeWhys.unshift(step.why);
        trace = step.prev;
      }
      nodeIds.unshift(a);
      return { nodeIds, edgeWhys };
    }
    for (const next of adj.get(cur) || []) {
      if (!visited.has(next.neighbor)) {
        visited.add(next.neighbor);
        parent.set(next.neighbor, { prev: cur, why: next.why });
        queue.push(next.neighbor);
      }
    }
  }

  return { nodeIds: [a, b], edgeWhys: [] };
}
