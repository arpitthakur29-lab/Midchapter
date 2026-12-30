import React from 'react'

export function GenreBar({ genres, activeGenre, onSelectGenre }) {
  return (
    <nav
      aria-label="Filter books by genre"
      className="no-scrollbar flex items-center gap-2 overflow-x-auto px-4 pb-3 pt-1"
    >
      <button
        id="genre-filter-all"
        type="button"
        onClick={() => onSelectGenre('All')}
        aria-pressed={activeGenre === 'All'}
        className={`pill-tactile ${
          activeGenre === 'All' ? 'pill-tactile-active' : 'pill-tactile-inactive'
        }`}
      >
        All
      </button>

      {genres.map((genre) => {
        const isActive = activeGenre === genre
        const safeId = genre.toLowerCase().replace(/[^a-z0-9]+/g, '-')
        return (
          <button
            key={genre}
            id={`genre-filter-${safeId}`}
            type="button"
            onClick={() => onSelectGenre(genre)}
            aria-pressed={isActive}
            className={`pill-tactile ${
              isActive ? 'pill-tactile-active' : 'pill-tactile-inactive'
            }`}
          >
            {genre}
          </button>
        )
      })}
    </nav>
  )
}
