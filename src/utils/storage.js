import {
  DEFAULT_FONT_ID,
  DEFAULT_INK_ID,
  DEFAULT_PAPER_ID,
  createStarterBooks,
} from '../constants/options'

const BOOKS_KEY = 'midchapter_books_v1'
const CUSTOM_GENRES_KEY = 'midchapter_custom_genres_v1'

function isValidBook(item) {
  return (
    item &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    typeof item.title === 'string'
  )
}

function normalizeBook(item) {
  const now = Date.now()
  return {
    id: item.id,
    title: item.title.trim() || 'Untitled',
    genres: Array.isArray(item.genres)
      ? item.genres.filter((g) => typeof g === 'string' && g.trim().length > 0)
      : [],
    content: typeof item.content === 'string' ? item.content : '',
    fontId: typeof item.fontId === 'string' ? item.fontId : DEFAULT_FONT_ID,
    inkId: typeof item.inkId === 'string' ? item.inkId : DEFAULT_INK_ID,
    paperId: typeof item.paperId === 'string' ? item.paperId : DEFAULT_PAPER_ID,
    createdAt: typeof item.createdAt === 'number' ? item.createdAt : now,
    updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : now,
  }
}

export function loadBooks() {
  try {
    const raw = window.localStorage.getItem(BOOKS_KEY)
    if (raw === null) {
      const starters = createStarterBooks()
      saveBooks(starters)
      return starters
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }
    return parsed.filter(isValidBook).map(normalizeBook)
  } catch {
    return []
  }
}

export function saveBooks(books) {
  try {
    window.localStorage.setItem(BOOKS_KEY, JSON.stringify(books))
    return true
  } catch {
    return false
  }
}

export function loadCustomGenres() {
  try {
    const raw = window.localStorage.getItem(CUSTOM_GENRES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((g) => typeof g === 'string' && g.trim().length > 0)
  } catch {
    return []
  }
}

export function saveCustomGenres(genres) {
  try {
    window.localStorage.setItem(CUSTOM_GENRES_KEY, JSON.stringify(genres))
    return true
  } catch {
    return false
  }
}
