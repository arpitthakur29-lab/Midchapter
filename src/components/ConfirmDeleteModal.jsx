import React, { useEffect } from 'react'
import { Trash2 } from 'lucide-react'

export function ConfirmDeleteModal({ isOpen, bookTitle, onCancel, onConfirm }) {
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

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-5"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      aria-describedby="delete-modal-desc"
    >
      <button
        type="button"
        aria-label="Cancel deletion"
        onClick={onCancel}
        className="fixed inset-0 animate-fade-in bg-ink/45 backdrop-blur-[2px]"
      />

      <div className="relative z-10 w-full max-w-sm animate-scale-in rounded-3xl border border-border bg-paper p-5 shadow-sheet">
        <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-crimson/20 bg-crimson/10 text-crimson">
          <Trash2 className="h-5 w-5" />
        </div>

        <h2
          id="delete-modal-title"
          className="font-serif text-xl font-semibold text-ink"
        >
          Delete this book?
        </h2>
        <p id="delete-modal-desc" className="mt-1.5 text-sm leading-relaxed text-taupe">
          <span className="font-medium text-ink">&ldquo;{bookTitle}&rdquo;</span>{' '}
          will be permanently removed from this device. This action cannot be undone.
        </p>

        <div className="mt-5 flex items-center gap-2.5">
          <button
            id="delete-cancel-btn"
            type="button"
            onClick={onCancel}
            className="btn-tactile-paper flex-1 py-2.5 text-sm"
          >
            Keep Book
          </button>
          <button
            id="delete-confirm-btn"
            type="button"
            onClick={onConfirm}
            className="btn-tactile-danger flex-1 py-2.5 text-sm"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
