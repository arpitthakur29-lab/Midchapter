import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Plus, X } from 'lucide-react'
import { PRESET_GENRES } from '../constants/options'

export function BookModal(props) {
  if (!props.isOpen) return null
  const modalKey = `${props.mode || 'create'}-${props.initialTitle || ''}-${(props.initialGenres || []).join('|')}`
  return <BookModalContent key={modalKey} {...props} />
}

function BookModalContent({
  mode = 'create',
  initialTitle = '',
  initialGenres = [],
  customGenres = [],
  onClose,
  onSave,
  onAddCustomGenre,
}) {
  const [title, setTitle] = useState(initialTitle)
  const [selectedGenres, setSelectedGenres] = useState(initialGenres)
  const [customGenreInput, setCustomGenreInput] = useState('')
  const [titleError, setTitleError] = useState('')
  const [genreFeedback, setGenreFeedback] = useState('')
  const titleInputRef = useRef(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      titleInputRef.current?.focus()
    }, 120)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  // Prevent background scrolling when modal is open
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const allGenres = useMemo(() => {
    const seen = new Set()
    const merged = []
    for (const g of [...PRESET_GENRES, ...customGenres]) {
      const key = g.trim().toLowerCase()
      if (!key || seen.has(key)) continue
      seen.add(key)
      merged.push(g.trim())
    }
    return merged
  }, [customGenres])

  const toggleGenre = (genre) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((item) => item !== genre) : [...prev, genre],
    )
  }

  const handleAddCustomGenre = () => {
    const cleaned = customGenreInput.trim().replace(/\s+/g, ' ')
    if (!cleaned) return
    if (cleaned.length > 28) {
      setGenreFeedback('Keep genre names under 28 characters.')
      return
    }

    const existing = allGenres.find(
      (g) => g.toLowerCase() === cleaned.toLowerCase(),
    )

    if (existing) {
      if (!selectedGenres.includes(existing)) {
        setSelectedGenres((prev) => [...prev, existing])
      }
      setGenreFeedback(`Selected "${existing}".`)
    } else {
      onAddCustomGenre(cleaned)
      setSelectedGenres((prev) => [...prev, cleaned])
      setGenreFeedback(`Added "${cleaned}".`)
    }
    setCustomGenreInput('')
  }

  const handleCustomKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      handleAddCustomGenre()
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setTitleError('Please enter a title for your book.')
      titleInputRef.current?.focus()
      return
    }
    onSave({
      title: trimmedTitle,
      genres: selectedGenres,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="fixed inset-0 animate-fade-in bg-ink/40 backdrop-blur-[2px]"
      />

      {/* Sheet / Dialog */}
      <div className="relative z-10 flex max-h-[88dvh] w-full max-w-lg animate-slide-up flex-col overflow-hidden rounded-t-[28px] border border-border bg-paper shadow-sheet sm:animate-scale-in sm:rounded-3xl">
        {/* Grab handle on mobile */}
        <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <div className="h-1.5 w-10 rounded-full bg-border-deep" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/80 px-5 pb-3.5 pt-3 sm:pt-4">
          <div>
            <h2
              id="book-modal-title"
              className="font-serif text-xl font-semibold text-ink"
            >
              {mode === 'edit' ? 'Book Details' : 'Add New Book'}
            </h2>
            <p className="mt-0.5 text-xs text-taupe">
              {mode === 'edit'
                ? 'Update the title or assigned genres.'
                : 'Give your manuscript a title and optional genres.'}
            </p>
          </div>
          <button
            id="book-modal-close-btn"
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn-tactile-paper h-9 w-9 rounded-full p-0"
          >
            <X className="h-4 w-4 text-taupe" />
          </button>
        </div>

        {/* Scrollable body */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            {/* Title Input */}
            <div>
              <label
                htmlFor="book-title-input"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-taupe"
              >
                Book Title <span className="text-crimson">*</span>
              </label>
              <input
                ref={titleInputRef}
                id="book-title-input"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  if (titleError) setTitleError('')
                }}
                placeholder="e.g., Letters from the Coast"
                maxLength={120}
                className={`w-full rounded-xl border bg-surface px-3.5 py-3 font-serif text-base text-ink placeholder:font-sans placeholder:text-taupe-light focus:outline-none focus:ring-2 ${
                  titleError
                    ? 'border-crimson focus:ring-crimson/20'
                    : 'border-border focus:border-ink/40 focus:ring-ink/10'
                }`}
              />
              {titleError && (
                <p className="mt-1.5 text-xs font-medium text-crimson">
                  {titleError}
                </p>
              )}
            </div>

            {/* Inline Custom Genre input */}
            <div>
              <label
                htmlFor="custom-genre-input"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-taupe"
              >
                Add Custom Genre
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="custom-genre-input"
                  type="text"
                  value={customGenreInput}
                  onChange={(e) => {
                    setCustomGenreInput(e.target.value)
                    if (genreFeedback) setGenreFeedback('')
                  }}
                  onKeyDown={handleCustomKeyDown}
                  placeholder="Create a genre (e.g., Travelogue)"
                  maxLength={32}
                  className="min-w-0 flex-1 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-taupe-light focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-ink/10"
                />
                <button
                  id="add-custom-genre-btn"
                  type="button"
                  onClick={handleAddCustomGenre}
                  disabled={!customGenreInput.trim()}
                  className="btn-tactile-paper shrink-0 px-3.5 py-2.5 text-sm"
                >
                  <Plus className="h-4 w-4" />
                  Add
                </button>
              </div>
              {genreFeedback && (
                <p className="mt-1.5 text-xs text-taupe">{genreFeedback}</p>
              )}
            </div>

            {/* Multi-select Genre Chips */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-taupe">
                  Genres
                </span>
                {selectedGenres.length > 0 && (
                  <span className="text-xs font-medium text-ink">
                    {selectedGenres.length} selected
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {allGenres.map((genre) => {
                  const isSelected = selectedGenres.includes(genre)
                  const safeId = genre.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                  return (
                    <button
                      key={genre}
                      id={`modal-genre-chip-${safeId}`}
                      type="button"
                      onClick={() => toggleGenre(genre)}
                      aria-pressed={isSelected}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-100 select-none ${
                        isSelected
                          ? 'border-ink-deep bg-ink text-paper shadow-tactile-ink active:translate-y-[2px]'
                          : 'border-border bg-surface text-taupe shadow-tactile-sm hover:border-border-deep hover:text-ink active:translate-y-[1.5px]'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3 stroke-[2.5]" />}
                      {genre}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Sticky footer actions */}
          <div className="pb-safe border-t border-border/80 bg-paper px-5 pt-3.5">
            <div className="flex items-center gap-2.5 pb-4">
              <button
                id="book-modal-cancel-btn"
                type="button"
                onClick={onClose}
                className="btn-tactile-paper flex-1 py-3 text-sm"
              >
                Cancel
              </button>
              <button
                id="book-modal-save-btn"
                type="submit"
                className="btn-tactile-ink flex-[1.6] py-3 text-sm"
              >
                {mode === 'edit' ? 'Save Changes' : 'Create Book'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
