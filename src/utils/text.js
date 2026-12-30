export function countWords(text) {
  if (!text || typeof text !== 'string') return 0
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).filter(Boolean).length
}

export function formatWordCount(count) {
  return count === 1 ? '1 word' : `${count.toLocaleString()} words`
}

export function buildExcerpt(text, maxLength = 132) {
  if (!text || typeof text !== 'string') return ''
  const collapsed = text.replace(/\s+/g, ' ').trim()
  if (!collapsed) return ''
  if (collapsed.length <= maxLength) return collapsed
  const sliced = collapsed.slice(0, maxLength)
  const lastSpace = sliced.lastIndexOf(' ')
  return `${(lastSpace > 48 ? sliced.slice(0, lastSpace) : sliced).trimEnd()}…`
}

export function formatLastEdited(timestamp) {
  if (!timestamp || typeof timestamp !== 'number') return 'Just now'
  const now = Date.now()
  const diffMs = Math.max(0, now - timestamp)
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHr = Math.floor(diffMin / 60)

  if (diffSec < 45) return 'Just now'
  if (diffMin < 60) return `${diffMin}m ago`
  if (diffHr < 24) {
    const date = new Date(timestamp)
    const today = new Date(now)
    if (date.toDateString() === today.toDateString()) {
      return `${diffHr}h ago`
    }
  }

  const date = new Date(timestamp)
  const today = new Date(now)
  const yesterday = new Date(now)
  yesterday.setDate(today.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday'
  }

  const sameYear = date.getFullYear() === today.getFullYear()
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  })
}

export function generateId(prefix = 'book') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}
