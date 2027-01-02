import { useEffect, useState } from 'react'

const DOWNLOAD = 'https://github.com/MarvelousCoder/ALICE_modernized/releases/latest/download/ALICE-Helper.exe'

export default function HelperStatus() {
    const [connected, setConnected] = useState(false)

    useEffect(() => {
        async function check() {
            const response = await fetch('http://127.0.0.1:8765/health', {
                targetAddressSpace: 'loopback',
            } as RequestInit).catch(() => null)
            setConnected(!!response?.ok)
        }
        check()
        const timer = setInterval(check, 10000)
        return () => clearInterval(timer)
    }, [])

    return (
        <div className="flex flex-wrap items-center gap-2 text-sm">
            <span role="status" className="text-muted">
                {connected ? '● Helper connected' : '○ Helper not connected'}
            </span>
            {!connected && <a href={DOWNLOAD} className="text-amber underline">Download for Windows</a>}
        </div>
    )
}