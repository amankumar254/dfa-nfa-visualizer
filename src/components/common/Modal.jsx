/**
 * Accessible modal built on the native <dialog> element, which provides focus trapping,
 * the Escape key and a backdrop. Rendering is controlled by the `open` prop.
 */
import { useEffect, useRef } from 'react';

export default function Modal({ open, onClose, title, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="modal-title"
      className="m-auto w-[min(92vw,28rem)] rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/50"
    >
      <div className="p-5">
        <h2 id="modal-title" className="text-lg font-bold">
          {title}
        </h2>
        <div className="mt-2 text-sm text-ink-2">{children}</div>
      </div>
    </dialog>
  );
}
