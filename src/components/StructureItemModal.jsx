import React, { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'

export function StructureItemModal(props) {
  if (!props.isOpen) return null
  const modalKey = `${props.heading}-${props.initialTitle || ''}-${(props.presets || []).join('|')}`
  return <StructureItemModalContent key={modalKey} {...props} />
}

function StructureItemModalContent({
  heading,
  subtitle,
  inputLabel = 'Title',
  placeholder = 'Enter title…',
  initialTitle = '',
  presets = [],
  saveLabel = 'Save',
  onClose,
  onSave,
}) {
  const [title, setTitle] = useState(initialTitle)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus()
      if (initialTitle) {
        inputRef.current?.select()
      }
    }, 100)
    return () => clearTimeout(timer)
  }, [initialTitle])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleSelectPreset = (preset) => {
    setTitle(preset)
    if (error) setError('')
    inputRef.current?.focus()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const cleaned = title.trim().replace(/\s+/g, ' ')
    if (!cleaned) {
      setError('Please enter a title or choose a preset.')
      inputRef.current?.focus()
      return
    }
    onSave(cleaned)
  }

  return (
    <div
      className="fixed inset-0 z-[65] flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="structure-modal-title"
    >
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="fixed inset-0 animate-fade-in bg-ink/40 backdrop-blur-[2px]"
      />

      <div className="relative z-10 flex w-full max-w-md animate-slide-up flex-col overflow-hidden rounded-t-[28px] border border-border bg-paper shadow-sheet sm:animate-scale-in sm:rounded-3xl">
        <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <div className="h-1.5 w-10 rounded-full bg-border-deep" />
        </div>

        <div className="flex items-center justify-between border-b border-border/80 px-5 pb-3.5 pt-3 sm:pt-4">
          <div className="min-w-0 pr-3">
            <h2
              id="structure-modal-title"
              className="truncate font-serif text-xl font-semibold text-ink"
            >
              {heading}
            </h2>
            {subtitle && (
              <p className="mt-0.5 truncate text-xs text-taupe">{subtitle}</p>
            )}
          </div>
          <button
            id="structure-modal-close-btn"
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn-tactile-paper h-9 w-9 shrink-0 rounded-full p-0"
          >
            <X className="h-4 w-4 text-taupe" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
          {presets.length > 0 && (
            <div>
              <span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-taupe">
                Quick Presets
              </span>
              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => {
                  const isActive = title.trim().toLowerCase() === preset.toLowerCase()
                  const safeId = preset.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                  return (
                    <button
                      key={preset}
                      id={`structure-preset-${safeId}`}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      aria-pressed={isActive}
                      className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-100 select-none ${
                        isActive
                          ? 'border-ink-deep bg-ink text-paper shadow-tactile-ink'
                          : 'border-border bg-surface text-taupe shadow-tactile-sm hover:border-border-deep hover:text-ink active:translate-y-[1.5px]'
                      }`}
                    >
                      {preset}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="structure-title-input"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-taupe"
            >
              {inputLabel}
            </label>
            <input
              ref={inputRef}
              id="structure-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (error) setError('')
              }}
              placeholder={placeholder}
              maxLength={80}
              className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 font-serif text-base text-ink placeholder:font-sans placeholder:text-taupe-light focus:outline-none focus:ring-2 ${
                error
                  ? 'border-crimson focus:ring-crimson/20'
                  : 'border-border focus:border-ink/40 focus:ring-ink/10'
              }`}
            />
            {error && (
              <p className="mt-1.5 text-xs font-medium text-crimson">{error}</p>
            )}
          </div>

          <div className="pb-safe flex items-center gap-2.5 pb-1 pt-1">
            <button
              id="structure-modal-cancel-btn"
              type="button"
              onClick={onClose}
              className="btn-tactile-paper flex-1 py-2.5 text-sm"
            >
              Cancel
            </button>
            <button
              id="structure-modal-save-btn"
              type="submit"
              className="btn-tactile-ink flex-[1.5] py-2.5 text-sm"
            >
              {saveLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
