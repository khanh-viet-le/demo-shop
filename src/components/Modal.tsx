import { ReactNode } from "react";

interface ModalProps {
  id: string;
  open: boolean;
  children: ReactNode;
}

export default function Modal({ id, open, children }: ModalProps) {
  if (!open) {
    return null;
  }
  return (
    <div className="modal-backdrop" id={id} role="presentation">
      <section className="modal" role="dialog" aria-modal="true">
        {children}
      </section>
    </div>
  );
}
