/**
 * Open a native dialog as a modal with focus on the dialog itself.
 *
 * `showModal()` alone focuses the first focusable element inside, which in every
 * dialog on this site is the close button, and Chrome draws its focus ring there
 * even when the dialog was opened with a mouse: a blue box on the ✕ that stays
 * until focus moves. Focusing the dialog keeps Escape, the focus trap and focus
 * return, and a keyboard user is one Tab from the close button. The dialog needs
 * `tabIndex={-1}`; globals.css drops its own outline.
 */
export function showModalQuietly(dialog: HTMLDialogElement) {
  dialog.showModal();
  dialog.focus();
}
