import { describe, expect, it } from 'vitest'
import { formatDate, slugify } from './format.js'

describe('slugify', () => {
  it('lowercases and hyphenates a role title', () => {
    expect(slugify('Senior React Developer')).toBe('senior-react-developer')
  })

  it('collapses punctuation and trims edge hyphens', () => {
    expect(slugify('  AI / ML Engineer!! ')).toBe('ai-ml-engineer')
  })

  it('falls back to hirebrief when nothing usable remains', () => {
    expect(slugify('!!!')).toBe('hirebrief')
    expect(slugify('')).toBe('hirebrief')
  })
})

describe('formatDate', () => {
  it('returns an empty string for missing or invalid dates', () => {
    expect(formatDate('')).toBe('')
    expect(formatDate('not-a-date')).toBe('')
  })

  it('formats a valid ISO date with its year', () => {
    expect(formatDate('2026-12-30T12:00:00Z')).toContain('2026')
  })
})
