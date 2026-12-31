import type { ComponentProps } from 'react'

export default function Field({ label, ...props }: ComponentProps<'input'> & { label: string }) {
    return (
        <label className="block space-y-1.5 text-sm text-muted">
            <span>{label}</span>
            <input className="field text-base text-paper" required {...props} />
        </label>
    )
}