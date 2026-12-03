import Button from './Button.jsx';
import Modal from './Modal.jsx';

/** Confirmation for destructive actions such as deleting a saved automaton. */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  onConfirm,
  onCancel,
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p>{message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="primary" onClick={onConfirm} className="!bg-bad">
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
