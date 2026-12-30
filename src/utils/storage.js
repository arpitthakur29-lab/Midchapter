import {
  DEFAULT_FONT_ID,
  DEFAULT_INK_ID,
  DEFAULT_PAPER_ID,
  createStarterBooks,
} from '../constants/options'
import { normalizeAndMigrateBook } from './bookStructure'

const BOOKS_KEY = 'midchapter_books_v1'
const CUSTOM_GENRES_KEY = 'midchapter_custom_genres_v1'

const DEFAULT_STYLE = {
  fontId: DEFAULT_FONT_ID,
  inkId: DEFAULT_INK_ID,
  paperId: DEFAULT_PAPER_ID,
}

function isValidBook(item) {
  return (
    item &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    typeof item.title === 'string'
  )
}

function didBookNeedMigration(raw) {
  if (!raw || typeof raw !== 'object') return false
  if (!Array.isArray(raw.chapters) || raw.chapters.length === 0) return true
  for (const ch of raw.chapters) {
    if (!ch || !Array.isArray(ch.sections) || ch.sections.length === 0) {
      return true
    }
    for (const sec of ch.sections) {
      if (!sec || typeof sec.wordCount !== 'number') {
        return true
      }
    }
  }
  return false
}

export function loadBooks() {
  try {
    const raw = window.localStorage.getItem(BOOKS_KEY)
    if (raw === null) {
      const starters = createStarterBooks().map((item) =>
        normalizeAndMigrateBook(item, DEFAULT_STYLE),
      )
      saveBooks(starters)
      return starters
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }
    const valid = parsed.filter(isValidBook)
    const needsPersist = valid.some(didBookNeedMigration)
    const migrated = valid.map((item) =>
      normalizeAndMigrateBook(item, DEFAULT_STYLE),
    )
    if (needsPersist) {
      saveBooks(migrated)
    }
    return migrated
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
