/**
 * Graph adapter: converts the domain automaton model into Cytoscape data and styles.
 *
 * This file is the ONLY bridge between automata data and Cytoscape. The algorithms never
 * import Cytoscape, and the React component only passes plain highlight data (plan section 10,
 * module 8).
 */
import { EPSILON, EPSILON_LABEL } from '../utils/constants.js';

const START_PREFIX = '__start__';

/** Stable edge id for all transitions that share (from, to, epsilon-or-symbol). */
export function edgeIdFor(transition) {
  const kind = transition.symbol === EPSILON ? 'eps' : 'sym';
  return `e:${transition.from}:${transition.to}:${kind}`;
}

/**
 * Converts an automaton into Cytoscape elements.
 *
 * Transitions with the same source and destination are drawn as ONE edge labelled "0, 1" so
 * the diagram stays readable. The edge remembers every transition id it stands for, so
 * highlighting still works at the transition level.
 *
 * @param {Object} automaton
 * @returns {{nodes: Object[], edges: Object[], transitionToEdge: Map<string, string>}}
 */
export function toCytoscapeElements(automaton) {
  const accepting = new Set(automaton.acceptingStates);
  const alphabetOrder = new Map(automaton.alphabet.map((s, i) => [s, i]));
  const nodes = automaton.states.map((state) => ({
    group: 'nodes',
    data: {
      id: state.id,
      label: state.label || state.id,
      accepting: accepting.has(state.id),
      initial: state.id === automaton.initialState,
    },
    position: { x: state.x ?? 0, y: state.y ?? 0 },
  }));

  // Invisible anchor node + arrow, so the initial state shows the usual incoming "Start" arrow.
  const initial = automaton.states.find((s) => s.id === automaton.initialState);
  if (initial) {
    nodes.push({
      group: 'nodes',
      classes: 'start-marker',
      data: { id: `${START_PREFIX}${initial.id}`, label: 'Start' },
      position: { x: (initial.x ?? 0) - 95, y: initial.y ?? 0 },
      selectable: false,
      grabbable: false,
    });
  }

  const groups = new Map();
  const transitionToEdge = new Map();
  for (const t of automaton.transitions) {
    const id = edgeIdFor(t);
    transitionToEdge.set(t.id, id);
    if (!groups.has(id))
      groups.set(id, { id, from: t.from, to: t.to, symbols: [], ids: [], eps: false });
    const group = groups.get(id);
    group.ids.push(t.id);
    if (t.symbol === EPSILON) group.eps = true;
    else group.symbols.push(t.symbol);
  }

  const edges = Array.from(groups.values())
    // Skip edges whose endpoints do not exist (the validator reports them separately).
    .filter(
      (g) =>
        automaton.states.some((s) => s.id === g.from) && automaton.states.some((s) => s.id === g.to)
    )
    .map((g) => ({
      group: 'edges',
      classes: g.eps ? 'epsilon' : '',
      data: {
        id: g.id,
        source: g.from,
        target: g.to,
        transitionIds: g.ids,
        label: g.eps
          ? EPSILON_LABEL
          : g.symbols
              .sort((a, b) => (alphabetOrder.get(a) ?? 0) - (alphabetOrder.get(b) ?? 0))
              .join(', '),
      },
    }));

  if (initial) {
    edges.push({
      group: 'edges',
      classes: 'start-edge',
      data: {
        id: `${START_PREFIX}edge`,
        source: `${START_PREFIX}${initial.id}`,
        target: initial.id,
        label: '',
      },
    });
  }

  return { nodes, edges, transitionToEdge };
}

/**
 * Turns a trace step into plain highlight data.
 *
 * @param {Object|null} result - Execution result, or null when nothing has run.
 * @param {number} stepIndex - Selected step.
 * @param {Map<string,string>} transitionToEdge - From `toCytoscapeElements`.
 * @returns {{active: string[], visited: string[], currentEdges: string[], epsilonEdges: string[],
 *   pastEdges: string[], outcome: (null|'accepted'|'rejected')}}
 */
export function computeHighlights(result, stepIndex, transitionToEdge) {
  const empty = {
    active: [],
    visited: [],
    currentEdges: [],
    epsilonEdges: [],
    pastEdges: [],
    outcome: null,
  };
  if (!result || !result.steps || result.steps.length === 0) return empty;

  const step = result.steps[Math.min(stepIndex, result.steps.length - 1)];
  const toEdges = (ids) =>
    Array.from(new Set((ids ?? []).map((id) => transitionToEdge.get(id)).filter(Boolean)));

  const visited = new Set();
  const past = new Set();
  for (let i = 0; i < step.index; i += 1) {
    const s = result.steps[i];
    s.activeStates.forEach((id) => visited.add(id));
    toEdges(s.traversedTransitionIds).forEach((id) => past.add(id));
    toEdges(s.epsilonTransitionIds).forEach((id) => past.add(id));
  }

  const currentEdges = toEdges(step.traversedTransitionIds);
  const epsilonEdges = toEdges(step.epsilonTransitionIds);
  const isLast = step.index === result.steps.length - 1;

  return {
    active: step.activeStates,
    visited: Array.from(visited).filter((id) => !step.activeStates.includes(id)),
    currentEdges,
    epsilonEdges,
    pastEdges: Array.from(past).filter(
      (id) => !currentEdges.includes(id) && !epsilonEdges.includes(id)
    ),
    outcome:
      isLast && (result.status === 'accepted' || result.status === 'rejected')
        ? result.status
        : null,
  };
}

/** Reads the graph color tokens from CSS so the canvas always matches the active theme. */
export function readGraphTokens(element = document.documentElement) {
  const css = getComputedStyle(element);
  const get = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  return {
    nodeFill: get('--graph-node-fill', '#ffffff'),
    nodeBorder: get('--graph-node-border', '#64748b'),
    edge: get('--graph-edge', '#94a3b8'),
    label: get('--graph-label', '#172033'),
    labelBg: get('--surface', '#ffffff'),
    muted: get('--text-secondary', '#5b667a'),
    active: get('--graph-active', '#4f46e5'),
    visited: get('--graph-visited', '#0d9488'),
    path: get('--graph-path', '#15803d'),
    dead: get('--graph-dead', '#b91c1c'),
  };
}

/** Builds the Cytoscape stylesheet from theme tokens (plan section 5.3). */
export function buildGraphStyle(tokens, { reducedMotion = false } = {}) {
  const transition = reducedMotion
    ? {}
    : {
        'transition-property':
          'background-color, border-color, line-color, target-arrow-color, width, underlay-opacity',
        'transition-duration': '200ms',
      };

  return [
    {
      selector: 'node',
      style: {
        shape: 'ellipse',
        width: 56,
        height: 56,
        'background-color': tokens.nodeFill,
        'background-opacity': 1,
        'border-width': 2.5,
        'border-color': tokens.nodeBorder,
        label: 'data(label)',
        color: tokens.label,
        'font-size': 15,
        'font-weight': 600,
        'text-valign': 'center',
        'text-halign': 'center',
        'underlay-color': tokens.active,
        'underlay-opacity': 0,
        'underlay-padding': 9,
        'underlay-shape': 'ellipse',
        ...transition,
      },
    },
    // Accepting states keep their double circle no matter what else is highlighted.
    { selector: 'node[?accepting]', style: { 'border-width': 7, 'border-style': 'double' } },
    {
      selector: 'node.visited',
      style: {
        'border-color': tokens.visited,
        'background-color': tokens.visited,
        'background-opacity': 0.14,
      },
    },
    {
      selector: 'node.active',
      style: {
        'border-color': tokens.active,
        'background-color': tokens.active,
        'background-opacity': 0.2,
        'underlay-opacity': 0.28,
      },
    },
    {
      selector: 'node.result-accepted',
      style: {
        'border-color': tokens.path,
        'background-color': tokens.path,
        'underlay-color': tokens.path,
      },
    },
    {
      selector: 'node.result-rejected',
      style: {
        'border-color': tokens.dead,
        'background-color': tokens.dead,
        'underlay-color': tokens.dead,
      },
    },
    {
      selector: 'node.start-marker',
      style: {
        width: 1,
        height: 1,
        'background-opacity': 0,
        'border-width': 0,
        label: 'data(label)',
        'font-size': 12,
        'font-weight': 600,
        color: tokens.muted,
        'text-valign': 'top',
        'text-margin-y': -6,
        events: 'no',
      },
    },
    {
      selector: 'edge',
      style: {
        'curve-style': 'bezier',
        width: 2,
        'line-color': tokens.edge,
        'target-arrow-color': tokens.edge,
        'target-arrow-shape': 'triangle',
        'arrow-scale': 1.1,
        label: 'data(label)',
        color: tokens.label,
        'font-size': 14,
        'font-weight': 600,
        'text-background-color': tokens.labelBg,
        'text-background-opacity': 0.92,
        'text-background-padding': 3,
        'text-background-shape': 'roundrectangle',
        'text-rotation': 'none',
        'control-point-step-size': 70,
        'loop-direction': '-90deg',
        'loop-sweep': '40deg',
        ...transition,
      },
    },
    { selector: 'edge.epsilon', style: { 'line-style': 'dashed', 'line-dash-pattern': [7, 5] } },
    {
      selector: 'edge.start-edge',
      style: {
        'curve-style': 'straight',
        width: 2.5,
        'line-color': tokens.muted,
        'target-arrow-color': tokens.muted,
        events: 'no',
      },
    },
    {
      selector: 'edge.past',
      style: { 'line-color': tokens.visited, 'target-arrow-color': tokens.visited, width: 3 },
    },
    {
      selector: 'edge.current',
      style: {
        'line-color': tokens.path,
        'target-arrow-color': tokens.path,
        width: 4.5,
        'z-index': 10,
      },
    },
    {
      selector: 'edge.current-epsilon',
      style: {
        'line-color': tokens.active,
        'target-arrow-color': tokens.active,
        width: 4,
        'z-index': 10,
      },
    },
  ];
}
