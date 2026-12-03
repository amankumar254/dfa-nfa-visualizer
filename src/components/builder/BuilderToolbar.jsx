import { useRef } from 'react';
import { Download, FilePlus2, FlaskConical, Save, Upload } from 'lucide-react';
import Button from '../common/Button.jsx';
import { TYPE_LABELS } from '../../utils/constants.js';

/** Name, type and file actions for the builder. */
export default function BuilderToolbar({
  automaton,
  onName,
  onType,
  onNew,
  onSave,
  onExport,
  onImportFile,
  onTest,
  canTest,
}) {
  const fileRef = useRef(null);

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <div>
          <label htmlFor="automaton-name" className="mb-1 block text-xs font-semibold text-ink-2">
            Name
          </label>
          <input
            id="automaton-name"
            value={automaton.name}
            onChange={(e) => onName(e.target.value)}
            maxLength={80}
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
          />
        </div>
        <div>
          <label htmlFor="automaton-type" className="mb-1 block text-xs font-semibold text-ink-2">
            Type
          </label>
          <select
            id="automaton-type"
            value={automaton.type}
            onChange={(e) => onType(e.target.value)}
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
          >
            {Object.entries(TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button icon={FilePlus2} onClick={onNew}>
          New
        </Button>
        <Button icon={Save} onClick={onSave}>
          Save
        </Button>
        <Button icon={Download} onClick={onExport}>
          Export JSON
        </Button>
        <Button icon={Upload} onClick={() => fileRef.current?.click()}>
          Import JSON
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="Import automaton JSON file"
          tabIndex={-1}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImportFile(file);
            e.target.value = '';
          }}
        />
        <Button
          variant="primary"
          icon={FlaskConical}
          onClick={onTest}
          disabled={!canTest}
          className="ml-auto"
        >
          Test in Visualizer
        </Button>
      </div>
    </div>
  );
}
