import { describe, it, expect, vi } from 'vitest';
import cytoscape from 'cytoscape';
import {
  buildGraphStyle,
  computeHighlights,
  toCytoscapeElements,
} from '../../src/services/graphAdapter.js';
import { examples } from '../../src/data/exampleIndex.js';
import { simulate } from '../../src/algorithms/index.js';

const tokens = {
  nodeFill: '#fff',
  nodeBorder: '#64748b',
  edge: '#94a3b8',
  label: '#111',
  labelBg: '#fff',
  muted: '#666',
  active: '#4f46e5',
  visited: '#0d9488',
  path: '#15803d',
  dead: '#b91c1c',
};

const byId = (id) => examples.find((e) => e.id === id);

describe('toCytoscapeElements', () => {
  it('draws one node per state plus a Start marker and arrow', () => {
    const a = byId('dfa-ending-01');
    const { nodes, edges } = toCytoscapeElements(a);
    expect(nodes.filter((n) => !n.classes).length).toBe(a.states.length);
    expect(nodes.some((n) => n.classes === 'start-marker')).toBe(true);
    expect(edges.some((e) => e.classes === 'start-edge')).toBe(true);
  });

  it('marks accepting states and merges parallel transitions into one labelled edge', () => {
    const a = byId('dfa-containing-101');
    const { nodes, edges } = toCytoscapeElements(a);
    expect(nodes.find((n) => n.data.id === 'q3').data.accepting).toBe(true);
    const trap = edges.find((e) => e.data.id === 'e:q3:q3:sym');
    expect(trap.data.label).toBe('0, 1');
    expect(trap.data.transitionIds).toEqual(['t7', 't8']);
  });

  it('draws epsilon edges dashed with an ε label, separate from symbol edges', () => {
    const { edges } = toCytoscapeElements(byId('enfa-a-b-c-blocks'));
    const eps = edges.filter((e) => e.classes === 'epsilon');
    expect(eps).toHaveLength(2);
    expect(eps.every((e) => e.data.label === 'ε')).toBe(true);
  });

  it('maps every transition id to an edge', () => {
    for (const a of examples) {
      const { transitionToEdge } = toCytoscapeElements(a);
      a.transitions.forEach((t) => expect(transitionToEdge.has(t.id)).toBe(true));
    }
  });
});

describe('computeHighlights', () => {
  const a = byId('dfa-ending-01');
  const { transitionToEdge } = toCytoscapeElements(a);
  const result = simulate(a, '101');

  it('returns nothing when no trace exists', () => {
    expect(computeHighlights(null, 0, transitionToEdge).active).toEqual([]);
  });

  it('highlights the start state at step 0', () => {
    const h = computeHighlights(result, 0, transitionToEdge);
    expect(h.active).toEqual(['q0']);
    expect(h.currentEdges).toEqual([]);
    expect(h.outcome).toBeNull();
  });

  it('highlights the active state, the used edge and the visited history', () => {
    const h = computeHighlights(result, 2, transitionToEdge);
    expect(h.active).toEqual(['q1']);
    expect(h.currentEdges).toEqual(['e:q0:q1:sym']);
    expect(h.visited).toEqual(['q0']);
    expect(h.pastEdges).toEqual(['e:q0:q0:sym']);
  });

  it('reports the outcome only on the final step', () => {
    expect(computeHighlights(result, 2, transitionToEdge).outcome).toBeNull();
    expect(computeHighlights(result, 3, transitionToEdge).outcome).toBe('accepted');
    const rejected = simulate(a, '10');
    expect(computeHighlights(rejected, 2, transitionToEdge).outcome).toBe('rejected');
  });

  it('shows several active states for an NFA and epsilon edges for an epsilon-NFA', () => {
    const nfa = byId('nfa-contains-ab');
    const m = toCytoscapeElements(nfa).transitionToEdge;
    expect(computeHighlights(simulate(nfa, 'a'), 1, m).active).toEqual(['q0', 'q1']);

    const enfa = byId('enfa-a-b-c-blocks');
    const em = toCytoscapeElements(enfa).transitionToEdge;
    const h = computeHighlights(simulate(enfa, 'a'), 0, em);
    expect(h.active).toEqual(['q0', 'q1', 'q2']);
    expect(h.epsilonEdges.sort()).toEqual(['e:q0:q1:eps', 'e:q1:q2:eps']);
  });
});

describe('Cytoscape accepts our elements and stylesheet', () => {
  it('builds every example headlessly without style warnings', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const a of examples) {
      const { nodes, edges } = toCytoscapeElements(a);
      const cy = cytoscape({
        headless: true,
        elements: [...nodes, ...edges],
        style: buildGraphStyle(tokens),
      });
      expect(cy.nodes().length).toBe(nodes.length);
      expect(cy.edges().length).toBe(edges.length);
      cy.destroy();
    }
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    warn.mockRestore();
    error.mockRestore();
  });
});
