import { useId, useLayoutEffect, useRef, type ReactNode, type SyntheticEvent } from 'react'
import { Alert } from './Alert'
import { Button } from './Button'
import { SpinnerIcon } from './icons'

interface ConfirmDialogProps {
  title: string
  children: ReactNode
  confirmLabel: string
  cancelLabel: string
  /** True while the confirmed action runs. The dialog stays open until it ends. */
  isPending?: boolean
  /** Why the confirmed action failed. */
  errorMessage?: string
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Asks before doing something. Render it only while it should be open.
 * The native dialog keeps focus inside, closes on Escape and gives focus back when it closes.
 */
export function ConfirmDialog(props: ConfirmDialogProps) {
  const { title, children, confirmLabel, cancelLabel, isPending = false, errorMessage } = props
  const { onConfirm, onCancel } = props
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const bodyId = useId()

  // A layout effect, so close() runs before the dialog leaves the page and focus can return.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  function handleEscape(event: SyntheticEvent) {
    if (isPending) event.preventDefault()
    else onCancel()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      onCancel={handleEscape}
      // Chrome closes a dialog on a second Escape even if the first was refused. This prevents that.
      closedby={isPending ? 'none' : 'closerequest'}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-surface p-5 shadow-raised sm:p-6 text-ink backdrop:bg-ink/50"
    >
      <h2 id={titleId} className="text-xl font-bold">
        {title}
      </h2>
      <div id={bodyId} className="mt-2 mb-5">
        {children}
      </div>
      {errorMessage && <Alert message={errorMessage} />}
      {/* The safe choice comes first, so it gets focus when the dialog opens. */}
      <div className="mt-5 flex flex-wrap justify-end gap-3">
        <Button variant="secondary" aria-disabled={isPending} onClick={() => !isPending && onCancel()}>
          {cancelLabel}
        </Button>
        <Button aria-disabled={isPending} onClick={() => !isPending && onConfirm()}>
          {isPending && <SpinnerIcon />}
          {confirmLabel}
        </Button>
      </div>
      <p role="status" className="sr-only">
        {isPending && 'Please wait…'}
      </p>
    </dialog>
  )
}
