import { X } from 'lucide-react';
import './AdminModal.css';

export default function AdminModal({ title, onClose, children, footer }) {
  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div
        className="admin-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="admin-modal__close" onClick={onClose} aria-label="Закрыть">
          <X size={20} />
        </button>
        {title && (
          <h2 id="admin-modal-title" className="admin-modal__title">
            {title}
          </h2>
        )}
        <div className="admin-modal__body">{children}</div>
        {footer && <div className="admin-modal__footer">{footer}</div>}
      </div>
    </div>
  );
}
