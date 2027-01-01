import { useState } from 'react'

const windowsLinks: Record<string, string> = {
    calculator: 'calculator:',
    camera: 'microsoft.windows.camera:',
    calendar: 'outlookcal:',
}

export default function OpenButton({ app }: { app: string }) {
    const [status, setStatus] = useState('')

    async function open() {
        setStatus('Opening…')
        const response = await fetch('http://127.0.0.1:8765/open', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ app }),
            targetAddressSpace: 'loopback',
        } as RequestInit).catch(() => null)

        if (response?.ok) return setStatus('Opened')
        if (response) return setStatus((await response.json()).detail)
        if (windowsLinks[app]) {
            window.location.href = windowsLinks[app]
            return setStatus('Helper not running, so I asked Windows to open it.')
        }
        setStatus('Start ALICE Helper on this computer to open this app.')
    }

    return (
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
            <button className="btn" onClick={open}>Open {app}</button>
            <span role="status" className="text-muted">{status}</span>
        </div>
    )
}