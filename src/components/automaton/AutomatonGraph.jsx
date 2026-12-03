/**
 * Owns the Cytoscape instance lifecycle and keeps it in sync with React props.
 *
 * Division of work (plan section 10, module 8):
 * - `graphAdapter.js` converts data and computes highlight sets.
 * - This component creates, updates and destroys the Cytoscape instance.
 * - No automata algorithm runs here; the graph only displays a trace that was already computed.
 */
import { useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import cytoscape from 'cytoscape';
import { useTheme } from '../../hooks/useTheme.js';
import { prefersReducedMotion } from '../../hooks/useMediaQuery.js';
import {
  buildGraphStyle,
  computeHighlights,
  readGraphTokens,
  toCytoscapeElements,
} from '../../services/graphAdapter.js';

const HIGHLIGHT_CLASSES =
  'active visited result-accepted result-rejected current current-epsilon past';
const FIT_PADDING = 44;

/**
 * @param {Object} props
 * @param {Object} props.automaton - Automaton to draw.
 * @param {Object|null} [props.result] - Execution result used for highlighting.
 * @param {number} [props.stepIndex] - Selected trace step.
 * @param {(stateId: string, x: number, y: number) => void} [props.onNodeMoved] - Called after a drag.
 * @param {React.Ref} [props.ref] - Exposes zoomIn, zoomOut, fit and center for the toolbar.
 */
export default function AutomatonGraph({
  automaton,
  result = null,
  stepIndex = 0,
  onNodeMoved,
  ref,
  className = '',
}) {
  const containerRef = useRef(null);
  const cyRef = useRef(null);
  const lastIdRef = useRef(null);
  const needsFitRef = useRef(false);
  const movedRef = useRef(onNodeMoved);
  const { theme } = useTheme();

  const elements = useMemo(() => toCytoscapeElements(automaton), [automaton]);

  useEffect(() => {
    movedRef.current = onNodeMoved;
  }, [onNodeMoved]);

  useImperativeHandle(ref, () => ({
    zoomIn: () => zoomBy(cyRef.current, 1.25),
    zoomOut: () => zoomBy(cyRef.current, 0.8),
    fit: () => cyRef.current?.fit(undefined, FIT_PADDING),
    center: () => cyRef.current?.center(),
  }));

  // 1. Create the instance once.
  useEffect(() => {
    const container = containerRef.current;
    const cy = cytoscape({
      container,
      elements: [],
      style: buildGraphStyle(readGraphTokens(container), { reducedMotion: prefersReducedMotion() }),
      minZoom: 0.25,
      maxZoom: 3,
      wheelSensitivity: 0.25,
      boxSelectionEnabled: false,
    });
    cyRef.current = cy;

    // Keep the "Start" arrow attached when the initial state is dragged.
    cy.on('drag', 'node[?initial]', (event) => {
      const node = event.target;
      const marker = cy.getElementById(`__start__${node.id()}`);
      if (marker.nonempty()) marker.position({ x: node.position('x') - 95, y: node.position('y') });
    });
    cy.on('dragfree', 'node', (event) => {
      const node = event.target;
      if (node.hasClass('start-marker')) return;
      movedRef.current?.(node.id(), Math.round(node.position('x')), Math.round(node.position('y')));
    });

    // Resize with the container. The first time it has a real size, fit the graph.
    const observer = new ResizeObserver(() => {
      if (container.clientWidth === 0 || container.clientHeight === 0) return;
      cy.resize();
      if (needsFitRef.current) {
        cy.fit(undefined, FIT_PADDING);
        needsFitRef.current = false;
      }
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      cy.destroy();
      cyRef.current = null;
      lastIdRef.current = null;
    };
  }, []);

  // 2. Replace the elements whenever the automaton changes.
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    cy.batch(() => {
      cy.elements().remove();
      cy.add([...elements.nodes, ...elements.edges]);
    });
    // Refit only for a different automaton, so editing in the builder does not reset the view.
    if (lastIdRef.current !== automaton.id) {
      lastIdRef.current = automaton.id;
      const container = containerRef.current;
      if (container.clientWidth > 0 && container.clientHeight > 0) cy.fit(undefined, FIT_PADDING);
      else needsFitRef.current = true;
    }
  }, [elements, automaton.id]);

  // 3. Re-apply colors when the theme changes (Cytoscape cannot read CSS variables itself).
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    cy.style(
      buildGraphStyle(readGraphTokens(containerRef.current), {
        reducedMotion: prefersReducedMotion(),
      })
    );
  }, [theme]);

  // 4. Mirror the selected trace step onto the graph.
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    const h = computeHighlights(result, stepIndex, elements.transitionToEdge);
    cy.batch(() => {
      cy.elements().removeClass(HIGHLIGHT_CLASSES);
      h.pastEdges.forEach((id) => cy.getElementById(id).addClass('past'));
      h.currentEdges.forEach((id) => cy.getElementById(id).addClass('current'));
      h.epsilonEdges.forEach((id) => cy.getElementById(id).addClass('current-epsilon'));
      h.visited.forEach((id) => cy.getElementById(id).addClass('visited'));
      h.active.forEach((id) => {
        const node = cy.getElementById(id);
        node.addClass('active');
        if (h.outcome) node.addClass(`result-${h.outcome}`);
      });
    });
  }, [result, stepIndex, elements, theme]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`State diagram of ${automaton.name}. A text version is in the transition table.`}
      className={`graph-canvas themed h-full w-full ${className}`}
    />
  );
}

/** Zoom around the center of the visible canvas. */
function zoomBy(cy, factor) {
  if (!cy) return;
  cy.zoom({
    level: Math.min(cy.maxZoom(), Math.max(cy.minZoom(), cy.zoom() * factor)),
    renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 },
  });
}
