import { LocateFixed, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import IconButton from '../common/IconButton.jsx';

/** Zoom, fit and center controls for the graph canvas. `graphRef` is the AutomatonGraph ref. */
export default function GraphToolbar({ graphRef }) {
  return (
    <div role="toolbar" aria-label="Graph view controls" className="flex gap-1.5">
      <IconButton icon={ZoomIn} label="Zoom in" onClick={() => graphRef.current?.zoomIn()} />
      <IconButton icon={ZoomOut} label="Zoom out" onClick={() => graphRef.current?.zoomOut()} />
      <IconButton
        icon={Maximize2}
        label="Fit graph to view"
        onClick={() => graphRef.current?.fit()}
      />
      <IconButton
        icon={LocateFixed}
        label="Center graph"
        onClick={() => graphRef.current?.center()}
      />
    </div>
  );
}
