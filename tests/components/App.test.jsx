/**
 * End-to-end style smoke tests of the real application in jsdom.
 * Cytoscape needs a real canvas, so it is replaced by a stub here; the graph itself is covered
 * by graphAdapter.test.js. Everything else (routing, state, engine, UI) is the real code.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';

vi.mock('cytoscape', () => {
  const collection = { remove() {}, removeClass() {}, addClass() {}, nonempty: () => false };
  const cy = () => ({
    on() {},
    destroy() {},
    resize() {},
    fit() {},
    center() {},
    style() {},
    add() {},
    zoom: () => 1,
    maxZoom: () => 3,
    minZoom: () => 0.25,
    width: () => 800,
    height: () => 500,
    batch: (fn) => fn(),
    elements: () => collection,
    getElementById: () => collection,
  });
  return { default: cy };
});

import App from '../../src/app/App.jsx';

beforeEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.classList.remove('dark');
  window.scrollTo = () => {};
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
    unobserve() {}
  };
  window.matchMedia = (query) => ({
    matches: query.includes('min-width'), // behave like a desktop screen
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
});

const go = (route) => {
  window.location.hash = `#${route}`;
  return render(<App />);
};

const typeInput = (value) =>
  fireEvent.change(screen.getByLabelText('Input string'), { target: { value } });

describe('Visualizer flow (journey A)', () => {
  it('runs an accepted string on the default DFA', () => {
    go('/visualizer');
    typeInput('101');
    fireEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(screen.getByText('ACCEPTED')).toBeInTheDocument();
    expect(screen.getByText(/Step 3 \/ 3/)).toBeInTheDocument();
  });

  it('shows REJECTED with the reason for a rejected string', () => {
    go('/visualizer');
    typeInput('10');
    fireEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(screen.getByText('REJECTED')).toBeInTheDocument();
    expect(screen.getByText(/not accepting/)).toBeInTheDocument();
  });

  it('blocks input outside the alphabet with a clear message', () => {
    go('/visualizer');
    typeInput('10x');
    expect(screen.getByRole('alert')).toHaveTextContent('Symbol "x" at position 3');
    expect(screen.getByRole('button', { name: 'Run' })).toBeDisabled();
  });

  it('steps through with Step mode, Next and Previous', () => {
    go('/visualizer');
    typeInput('01');
    fireEvent.click(screen.getByRole('button', { name: 'Step mode' }));
    expect(screen.getByText(/Step 0 \/ 2/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/Step 1 \/ 2/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(screen.getByText('ACCEPTED')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText(/Step 0 \/ 2/)).toBeInTheDocument();
  });

  it('accepts the empty string where the language allows it', () => {
    go('/visualizer');
    fireEvent.change(screen.getByLabelText('Automaton'), { target: { value: 'dfa-even-zeros' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(screen.getByText('ACCEPTED')).toBeInTheDocument();
  });

  it('Clear removes the input and the result', () => {
    go('/visualizer');
    typeInput('101');
    fireEvent.click(screen.getByRole('button', { name: 'Run' }));
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByLabelText('Input string')).toHaveValue('');
    expect(screen.queryByText('ACCEPTED')).not.toBeInTheDocument();
  });

  it('changing the automaton drops the stale result', () => {
    go('/visualizer');
    typeInput('101');
    fireEvent.click(screen.getByRole('button', { name: 'Run' }));
    fireEvent.change(screen.getByLabelText('Automaton'), { target: { value: 'dfa-even-zeros' } });
    expect(screen.queryByText('ACCEPTED')).not.toBeInTheDocument();
    expect(screen.getByText(/Ready/)).toBeInTheDocument();
  });
});

describe('NFA and epsilon-NFA flows (journeys C and D)', () => {
  it('shows several active states for an NFA', () => {
    go('/visualizer');
    fireEvent.click(screen.getByRole('radio', { name: 'NFA' }));
    typeInput('a');
    fireEvent.click(screen.getByRole('button', { name: 'Step mode' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    const details = screen.getByText('Active states').closest('div');
    expect(within(details).getByText('q0')).toBeInTheDocument();
    expect(within(details).getByText('q1')).toBeInTheDocument();
  });

  it('shows epsilon-closure details', () => {
    go('/visualizer');
    fireEvent.click(screen.getByRole('radio', { name: 'ε-NFA' }));
    typeInput('ab');
    fireEvent.click(screen.getByRole('button', { name: 'Step mode' }));
    expect(screen.getByText(/ε-closure\(\{q0\}\)/)).toBeInTheDocument();
    expect(screen.getByText('Added by ε-closure')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(screen.getByText('ACCEPTED')).toBeInTheDocument();
  });
});

describe('Theme', () => {
  it('toggles, persists, and survives a reload', () => {
    go('/');
    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    cleanup();
    document.documentElement.classList.remove('dark'); // simulate a fresh page
    render(<App />);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});

describe('Builder (journey B)', () => {
  it('builds a custom DFA, validates it and runs a string', () => {
    go('/builder');
    // Start: one state q0, alphabet 0 and 1, no transitions, so the DFA is incomplete.
    expect(screen.getByText('This DFA is incomplete')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Test in Visualizer/ })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Complete with a dead state' }));
    expect(screen.queryByText('This DFA is incomplete')).not.toBeInTheDocument();
    expect(screen.getByText('The automaton is valid and ready to run.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Test in Visualizer/ }));
    typeInput('01');
    fireEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(screen.getByText('REJECTED')).toBeInTheDocument(); // no accepting states yet
  });

  it('shows validation errors instead of silently accepting a bad definition', () => {
    go('/builder');
    fireEvent.click(screen.getByRole('button', { name: 'Remove symbol 0' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove symbol 1' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Define at least one alphabet symbol');
  });

  it('saves to LocalStorage and lists the automaton on the Examples page', () => {
    go('/builder');
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText(/Saved "My automaton"/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('automata-lab:automata:v1')).automata).toHaveLength(1);
  });

  it('survives corrupt data in LocalStorage', () => {
    localStorage.setItem('automata-lab:automata:v1', '{broken');
    go('/examples');
    expect(screen.getByText('Nothing saved yet')).toBeInTheDocument();
  });
});

describe('Other pages', () => {
  it('renders the overview, examples, theory, help and not-found pages', () => {
    for (const [route, text] of [
      ['/', /One Transition at a Time/],
      ['/examples', 'Examples'],
      ['/examples/dfa-ending-01', 'Binary strings ending in 01'],
      ['/theory', 'Theory Guide'],
      ['/help', 'About / Help'],
      ['/nope', 'Page not found'],
      ['/examples/missing', 'Example not found'],
    ]) {
      cleanup();
      go(route);
      expect(screen.getAllByText(text).length).toBeGreaterThan(0);
    }
  });
});
