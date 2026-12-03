// The two text rules around a failed send.
//
// The composer is an uncontrolled textarea: the DOM holds the text while the user types,
// and `draft` is only the React-side mirror used when the box is not focused. These pure
// helpers keep the "restore only into an empty box" and "prefer the DOM unless it is empty"
// rules testable without a browser.

/**
 * Decide whether a refused send can put its text back.
 *
 * @param domValue - the textarea's current value.
 * @param draft - the React-side draft mirror.
 * @param sent - the text that was submitted.
 * @returns the text to restore, or `null` when either side already has content.
 */
export function restoredSentText(domValue: string, draft: string, sent: string): string | null {
  if (domValue !== '' || draft !== '') return null
  return sent
}

/**
 * Choose the text a submit should use.
 *
 * An empty DOM value is not "no text": the restored draft may be the only copy.
 *
 * @param domValue - the textarea's current value.
 * @param draft - the React-side draft mirror.
 * @returns the DOM value when present, otherwise the draft.
 */
export function submittedComposerText(domValue: string, draft: string): string {
  return domValue === '' ? draft : domValue
}
