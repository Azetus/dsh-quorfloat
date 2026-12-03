// Category 1 (interface): the rules around restoring a refused send.

import { describe, expect, test } from 'vitest'
import { restoredSentText, submittedComposerText } from '../src/logic/sent-text'

describe('restoring a refused send', () => {
  test('restores only into an empty composer', () => {
    expect(restoredSentText('', '', 'hello')).toBe('hello')
    expect(restoredSentText('typing', '', 'hello')).toBeNull()
    expect(restoredSentText('', 'draft', 'hello')).toBeNull()
    expect(restoredSentText('typing', 'draft', 'hello')).toBeNull()
  })
})

describe('submitting the composer', () => {
  test('uses the DOM value when present', () => {
    expect(submittedComposerText('typed', 'stale')).toBe('typed')
  })

  test('falls back to the restored draft when the DOM is empty', () => {
    expect(submittedComposerText('', 'restored')).toBe('restored')
  })
})
