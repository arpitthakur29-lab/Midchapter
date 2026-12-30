import React, { useEffect } from 'react'
import { RotateCcw, Trash2 } from 'lucide-react'

export function ConfirmDeleteModal({
  isOpen,
  title = 'Delete this book?',
  itemName = '',
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  variant = 'danger', // 'danger' | 'reset'
  onCancel,
  onConfirm,
}) {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancel()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onCancel])

  if (!isOpen) return null

  const Icon = variant === 'reset' ? RotateCcw : Trash2

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-5"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      aria-describedby="delete-modal-desc"
    >
      <button
        type="button"
        aria-label="Cancel action"
        onClick={onCancel}
        className="fixed inset-0 animate-fade-in bg-ink/45 backdrop-blur-[2px]"
      />

      <div className="relative z-10 w-full max-w-sm animate-scale-in rounded-3xl border border-border bg-paper p-5 shadow-sheet">
        <div
          className={`mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl border ${
            variant === 'reset'
              ? 'border-border-deep bg-cream-hover text-ink'
              : 'border-crimson/20 bg-crimson/10 text-crimson'
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>

        <h2
          id="delete-modal-title"
          className="font-serif text-xl font-semibold text-ink"
        >
          {title}
        </h2>
        <p id="delete-modal-desc" className="mt-1.5 text-sm leading-relaxed text-taupe">
          {description ? (
            description
          ) : (
            <>
              <span className="font-medium text-ink">&ldquo;{itemName}&rdquo;</span>{' '}
              will be permanently removed from this device. This action cannot be undone.
            </>
          )}
        </p>

        <div className="mt-5 flex items-center gap-2.5">
          <button
            id="delete-cancel-btn"
            type="button"
            onClick={onCancel}
            className="btn-tactile-paper flex-1 py-2.5 text-sm"
          >
            {cancelLabel}
          </button>
          <button
            id="delete-confirm-btn"
            type="button"
            onClick={onConfirm}
            className={`flex-1 py-2.5 text-sm ${
              variant === 'reset' ? 'btn-tactile-ink' : 'btn-tactile-danger'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
