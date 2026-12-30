import React, { useEffect, useMemo, useState } from 'react'
import { BookOpen, Feather, Plus } from 'lucide-react'
import {
  DEFAULT_FONT_ID,
  DEFAULT_INK_ID,
  DEFAULT_PAPER_ID,
  PRESET_GENRES,
} from './constants/options'
import {
  loadBooks,
  loadCustomGenres,
  saveBooks,
  saveCustomGenres,
} from './utils/storage'
import { generateId } from './utils/text'
import { GenreBar } from './components/GenreBar'
import { BookCard } from './components/BookCard'
import { BookModal } from './components/BookModal'
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal'
import { WritingCanvas } from './components/WritingCanvas'

export default function App() {
  const [books, setBooks] = useState(() => loadBooks())
  const [customGenres, setCustomGenres] = useState(() => loadCustomGenres())
  const [activeGenre, setActiveGenre] = useState('All')
  const [openBookId, setOpenBookId] = useState(null)
  const [bookModal, setBookModal] = useState(null) // null | { mode: 'create' } | { mode: 'edit', bookId }
  const [deleteTargetId, setDeleteTargetId] = useState(null)

  // Persist books safely whenever they change
  useEffect(() => {
    saveBooks(books)
  }, [books])

  // Persist custom genres safely whenever they change
  useEffect(() => {
    saveCustomGenres(customGenres)
  }, [customGenres])

  // Dynamic Top Genre Bar: ONLY genres that currently have at least one book assigned
  const activeGenres = useMemo(() => {
    const used = new Set()
    for (const book of books) {
      for (const genre of book.genres) {
        if (genre && genre.trim()) {
          used.add(genre.trim())
        }
      }
    }

    const ordered = []
    for (const preset of PRESET_GENRES) {
      if (used.has(preset)) {
        ordered.push(preset)
        used.delete(preset)
      }
    }

    // Append any custom genres alphabetically
    const remaining = Array.from(used).sort((a, b) => a.localeCompare(b))
    return [...ordered, ...remaining]
  }, [books])

  // Derive effective genre so deleting/editing the last book in a genre falls back to "All" cleanly
  const effectiveActiveGenre =
    activeGenre !== 'All' && !activeGenres.includes(activeGenre)
      ? 'All'
      : activeGenre

  const filteredBooks = useMemo(() => {
    const list =
      effectiveActiveGenre === 'All'
        ? books
        : books.filter((book) => book.genres.includes(effectiveActiveGenre))
    return [...list].sort((a, b) => b.updatedAt - a.updatedAt)
  }, [books, effectiveActiveGenre])

  const openBook = useMemo(
    () => books.find((b) => b.id === openBookId) || null,
    [books, openBookId],
  )

  const editingBook = useMemo(
    () =>
      bookModal?.mode === 'edit'
        ? books.find((b) => b.id === bookModal.bookId) || null
        : null,
    [books, bookModal],
  )

  const deleteTargetBook = useMemo(
    () => books.find((b) => b.id === deleteTargetId) || null,
    [books, deleteTargetId],
  )

  const handleAddCustomGenre = (genreName) => {
    setCustomGenres((prev) => {
      const exists = prev.some(
        (g) => g.toLowerCase() === genreName.toLowerCase(),
      )
      if (exists) return prev
      return [...prev, genreName]
    })
  }

  const handleSaveBookModal = ({ title, genres }) => {
    const now = Date.now()
    if (bookModal?.mode === 'edit' && bookModal.bookId) {
      setBooks((prev) =>
        prev.map((book) =>
          book.id === bookModal.bookId
            ? { ...book, title, genres, updatedAt: now }
            : book,
        ),
      )
    } else {
      const newBook = {
        id: generateId(),
        title,
        genres,
        content: '',
        fontId: DEFAULT_FONT_ID,
        inkId: DEFAULT_INK_ID,
        paperId: DEFAULT_PAPER_ID,
        createdAt: now,
        updatedAt: now,
      }
      setBooks((prev) => [newBook, ...prev])
      // Ensure the newly created book is immediately visible on the shelf
      if (activeGenre !== 'All' && !genres.includes(activeGenre)) {
        setActiveGenre('All')
      }
    }
    setBookModal(null)
  }

  const handleUpdateBook = (bookId, patch) => {
    const now = Date.now()
    setBooks((prev) =>
      prev.map((book) =>
        book.id === bookId
          ? { ...book, ...patch, updatedAt: now }
          : book,
      ),
    )
  }

  const handleConfirmDelete = () => {
    if (!deleteTargetId) return
    setBooks((prev) => prev.filter((book) => book.id !== deleteTargetId))
    if (openBookId === deleteTargetId) {
      setOpenBookId(null)
    }
    setDeleteTargetId(null)
  }

  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-paper text-ink">
      {/* Shelf Header + Dynamic Genre Bar */}
      <header
        aria-hidden={Boolean(openBook)}
        className="pt-safe sticky top-0 z-20 border-b border-border/80 bg-paper/95 backdrop-blur-md"
      >
        <div className="mx-auto w-full max-w-2xl">
          <div className="flex items-center justify-between px-4 pb-2.5 pt-4">
            <div className="flex items-center gap-2.5">
              <div
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-ink-deep bg-ink text-paper shadow-tactile-ink"
              >
                <Feather className="h-4 w-4" />
              </div>
              <div>
                <h1 className="font-serif text-[1.4rem] font-semibold leading-none tracking-[-0.015em] text-ink">
                  Midchapter
                </h1>
                <p className="mt-1 text-[11px] font-medium tracking-wide text-taupe">
                  Stored privately on this device
                </p>
              </div>
            </div>

            <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-medium tabular-nums text-taupe">
              {books.length} {books.length === 1 ? 'book' : 'books'}
            </span>
          </div>

          {/* Dynamic Top Genre Bar */}
          <GenreBar
            genres={activeGenres}
            activeGenre={effectiveActiveGenre}
            onSelectGenre={setActiveGenre}
          />
        </div>
      </header>

      {/* Main Book Shelf */}
      <main
        aria-hidden={Boolean(openBook)}
        className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pb-28 pt-4"
      >
        {filteredBooks.length > 0 ? (
          <div className="flex flex-col gap-3.5">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onOpen={(id) => setOpenBookId(id)}
              />
            ))}
          </div>
        ) : books.length === 0 ? (
          /* Empty library state */
          <div className="my-auto flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-surface text-taupe shadow-tactile">
              <BookOpen className="h-6 w-6" />
            </div>
            <h2 className="font-serif text-xl font-semibold text-ink">
              Your shelf is quiet
            </h2>
            <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-taupe">
              Begin a new book, essay, or notebook page. Everything stays right here on your device.
            </p>
            <button
              id="empty-create-book-btn"
              type="button"
              onClick={() => setBookModal({ mode: 'create' })}
              className="btn-tactile-ink mt-6 px-5 py-3 text-sm"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              Add New Book
            </button>
          </div>
        ) : (
          /* Empty filtered state (safe fallback) */
          <div className="my-auto flex flex-col items-center justify-center py-16 text-center">
            <h2 className="font-serif text-lg font-semibold text-ink">
              No books in {effectiveActiveGenre}
            </h2>
            <p className="mt-1.5 max-w-xs text-sm text-taupe">
              Tap below to return to your full shelf.
            </p>
            <button
              id="empty-reset-genre-btn"
              type="button"
              onClick={() => setActiveGenre('All')}
              className="btn-tactile-paper mt-5 px-4 py-2.5 text-sm"
            >
              Show All Books
            </button>
          </div>
        )}
      </main>

      {/* Tactile 3D "+" Floating Action Button (Bottom Right) */}
      {!openBook && (
        <div
          className="fixed bottom-0 right-0 z-30 flex justify-end p-5"
          style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 0px))' }}
        >
          <button
            id="fab-add-book"
            type="button"
            onClick={() => setBookModal({ mode: 'create' })}
            aria-label="Add new book"
            className="fab-tactile h-14 w-14"
          >
            <Plus className="h-6 w-6 stroke-[2.5]" />
          </button>
        </div>
      )}

      {/* Full-Screen Pen & Paper Writing Canvas */}
      {openBook && (
        <WritingCanvas
          book={openBook}
          onBack={() => setOpenBookId(null)}
          onUpdate={handleUpdateBook}
          onRequestDelete={() => setDeleteTargetId(openBook.id)}
          onRequestEditDetails={() =>
            setBookModal({ mode: 'edit', bookId: openBook.id })
          }
        />
      )}

      {/* Add / Edit Book Bottom Sheet Modal */}
      <BookModal
        isOpen={Boolean(bookModal)}
        mode={bookModal?.mode === 'edit' ? 'edit' : 'create'}
        initialTitle={editingBook ? editingBook.title : ''}
        initialGenres={editingBook ? editingBook.genres : []}
        customGenres={customGenres}
        onClose={() => setBookModal(null)}
        onSave={handleSaveBookModal}
        onAddCustomGenre={handleAddCustomGenre}
      />

      {/* In-App Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTargetBook)}
        bookTitle={deleteTargetBook?.title || ''}
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
