import { useEffect, useRef, type SubmitEvent } from 'react'

type Props = {
    mode: 'rename' | 'delete'
    title: string
    onCancel: () => void
    onConfirm: (title: string) => void
}

export default function ConversationDialog({ mode, title, onCancel, onConfirm }: Props) {
    const dialog = useRef<HTMLDialogElement>(null)

    useEffect(() => {
        if (!dialog.current?.open) dialog.current?.showModal()
    }, [])

    function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        const value = String(new FormData(event.currentTarget).get('title') ?? title).trim()
        if (value) onConfirm(value)
    }

    return (
        <dialog
            ref={dialog}
            onClose={onCancel}
            aria-labelledby="dialog-heading"
            className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-line bg-panel p-5 text-paper backdrop:bg-black/60 motion-safe:animate-enter"
        >
            <form onSubmit={submit} className="space-y-4">
                <h2 id="dialog-heading" className="text-lg font-bold">
                    {mode === 'rename' ? 'Rename conversation' : 'Delete conversation?'}
                </h2>
                {mode === 'rename' ? (
                    <input name="title" className="field" aria-label="Conversation name" defaultValue={title} maxLength={80} required autoFocus />
                ) : (
                    <p className="wrap-break-word text-muted">“{title}” will be deleted. This cannot be undone.</p>
                )}
                <div className="flex justify-end gap-2">
                    <button type="button" onClick={onCancel} autoFocus={mode === 'delete'} className="cursor-pointer rounded-lg px-4 py-2.5 hover:bg-line">
                        Cancel
                    </button>
                    <button className={mode === 'delete' ? 'cursor-pointer rounded-lg bg-red-400 px-4 py-2.5 font-semibold text-graphite hover:brightness-110' : 'btn'}>
                        {mode === 'delete' ? 'Delete' : 'Save'}
                    </button>
                </div>
            </form>
        </dialog>
    )
}