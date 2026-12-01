import { useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';

/** One mounted content tree: panel visibility never owns client/draft lifetimes. */
export function GamePanels({
  active,
  open,
  modal,
  onClose,
  children,
  feedback,
}: {
  active: boolean;
  open: boolean;
  modal: boolean;
  onClose: () => void;
  children: ReactNode;
  feedback: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = dialog.current!;
    if (!active) {
      node.open = true;
      return;
    }
    if (!open) {
      node.close();
      return;
    }
    if (node.open && node.matches(':modal') !== modal) node.close();
    if (!node.open) {
      if (modal) node.showModal();
      else node.show();
    }
  }, [active, open, modal]);
  return (
    <dialog
      ref={dialog}
      className="game-panels"
      aria-label={active ? 'Game panel' : 'Room and game controls'}
      onCancel={(event) => {
        // Nested rollback confirmation owns its own cancellation and focus return.
        if (event.target !== event.currentTarget) return;
        // Synchronize selection before native focus restoration allows reopening.
        event.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (!dialog.current?.open) onClose();
      }}
    >
      {active ? (
        <div className="panel-heading">
          <button type="button" autoFocus onClick={onClose}>
            Close panel
          </button>
        </div>
      ) : null}
      {feedback}
      {children}
    </dialog>
  );
}
