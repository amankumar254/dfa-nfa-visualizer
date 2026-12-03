/**
 * Help: controls, keyboard shortcuts, legend and project information.
 */
import PageHeader from '../components/layout/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import StateLegend from '../components/automaton/StateLegend.jsx';

const SHORTCUTS = [
  ['→', 'Next step'],
  ['←', 'Previous step'],
  ['Space', 'Play or pause'],
  ['R', 'Reset to the first step'],
  ['/', 'Focus the input string'],
  ['Enter', 'Run (while typing in the input)'],
];

const CONTROLS = [
  ['Run', 'Computes the whole trace and jumps to the final result.'],
  ['Step mode', 'Computes the trace but stays on the first step, so you advance yourself.'],
  ['Next / Previous', 'Move one step forward or back. Either one pauses playback.'],
  ['Play / Pause', 'Advance automatically at the chosen speed. Pause stops immediately.'],
  ['Reset', 'Return to the first step and cancel playback.'],
  ['Clear', 'Remove the input string and the result.'],
];

export default function HelpPage() {
  return (
    <>
      <PageHeader
        title="About / Help"
        description="Controls, shortcuts and how to read the diagram."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Controls">
          <dl className="space-y-3 text-sm">
            {CONTROLS.map(([term, text]) => (
              <div key={term}>
                <dt className="font-bold text-ink">{term}</dt>
                <dd className="text-ink-2">{text}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <Panel title="Keyboard shortcuts (Visualizer)">
          <table className="w-full text-sm">
            <caption className="sr-only">Keyboard shortcuts</caption>
            <tbody>
              {SHORTCUTS.map(([key, action]) => (
                <tr key={key}>
                  <th scope="row" className="w-24 border-b border-line py-2 text-left">
                    <kbd className="rounded-md border border-line bg-muted px-2 py-0.5 font-mono text-xs font-bold text-ink">
                      {key}
                    </kbd>
                  </th>
                  <td className="border-b border-line py-2 text-ink-2">{action}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-ink-2">
            Shortcuts are ignored while you type in a text field.
          </p>
        </Panel>

        <Panel title="Reading the diagram" className="lg:col-span-2">
          <StateLegend />
          <p className="mt-3 text-sm text-ink-2">
            Colors show execution status only. An accepting state is always drawn as a double
            circle, even when it is not active. The transition table on the Visualizer page lists
            the same automaton as text.
          </p>
        </Panel>

        <Panel title="Saving and sharing">
          <p className="text-sm leading-relaxed text-ink-2">
            Automata you save in the Builder are kept in this browser only (LocalStorage). Use
            Export to download a versioned JSON file and Import to load one. Imported files are
            validated before they are used, and malformed files show an error instead of loading.
          </p>
        </Panel>

        <Panel title="About">
          <p className="text-sm leading-relaxed text-ink-2">
            Automata Lab is a client-side Theory of Computation project. The automata engine is
            plain JavaScript with no dependency on React or Cytoscape, and is covered by unit tests.
            The diagram only displays the trace the engine computed.
          </p>
        </Panel>
      </div>
    </>
  );
}
