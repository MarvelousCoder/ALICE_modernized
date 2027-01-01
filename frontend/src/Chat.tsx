// import { useEffect, useRef, useState } from 'react'
// import { api, type User } from './api'
// import VoiceMark from './VoiceMark'

// type Message = { role: string; content: string; source: string | null }
// type Conversation = { id: number; title: string }
// type Reply = { conversation_id: number; reply: string; source: string }

// const labels: Record<string, string> = { llm: 'AI answer', local: 'Saved answer', error: 'Unavailable' }

// export default function Chat({ user, onLogout }: { user: User; onLogout: () => void }) {
//     const [conversations, setConversations] = useState<Conversation[]>([])
//     const [currentId, setCurrentId] = useState<number | null>(null)
//     const [messages, setMessages] = useState<Message[]>([])
//     const [draft, setDraft] = useState('')
//     const [pending, setPending] = useState('')
//     const [loading, setLoading] = useState(false)
//     const [error, setError] = useState('')
//     const end = useRef<HTMLDivElement>(null)
//     const busy = loading || !!pending

//     useEffect(() => {
//         api<Conversation[]>('/conversations')
//             .then(setConversations)
//             .catch((e: Error) => setError(e.message))
//     }, [])

//     useEffect(() => {
//         end.current?.scrollIntoView()
//     }, [messages, pending])

//     function newChat() {
//         setCurrentId(null)
//         setMessages([])
//         setError('')
//     }

//     async function open(id: number) {
//         setLoading(true)
//         setError('')
//         try {
//             setMessages(await api<Message[]>(`/conversations/${id}/messages`))
//             setCurrentId(id)
//         } catch (e) {
//             setError((e as Error).message)
//         } finally {
//             setLoading(false)
//         }
//     }

//     async function send() {
//         const text = draft.trim()
//         if (!text || busy) return
//         setPending(text)
//         setDraft('')
//         setError('')
//         try {
//             const data = await api<Reply>('/chat', { message: text, conversation_id: currentId })
//             setMessages((old) => [
//                 ...old,
//                 { role: 'user', content: text, source: null },
//                 { role: 'assistant', content: data.reply, source: data.source },
//             ])
//             if (currentId === null) {
//                 setCurrentId(data.conversation_id)
//                 setConversations((old) => [{ id: data.conversation_id, title: text.slice(0, 80) }, ...old])
//             }
//         } catch (e) {
//             setError((e as Error).message)
//             setDraft(text)
//         } finally {
//             setPending('')
//         }
//     }

//     const shown = pending ? [...messages, { role: 'user', content: pending, source: null }] : messages

//     return (
//         <div className="flex h-dvh flex-col md:flex-row">
//             <aside className="flex shrink-0 flex-col gap-3 bg-panel p-3 md:w-64">
//                 <button className="btn" onClick={newChat} disabled={busy}>New chat</button>
//                 <nav aria-label="Conversations" className="flex gap-1 overflow-x-auto md:flex-1 md:flex-col md:overflow-y-auto">
//                     {conversations.map((c) => (
//                         <button
//                             key={c.id}
//                             onClick={() => open(c.id)}
//                             disabled={busy}
//                             className={`max-w-48 shrink-0 cursor-pointer truncate rounded-lg px-3 py-2 text-left text-sm transition-colors md:max-w-none ${c.id === currentId ? 'bg-line' : 'text-muted hover:bg-graphite hover:text-paper'
//                                 }`}
//                         >
//                             {c.title}
//                         </button>
//                     ))}
//                 </nav>
//                 <div className="flex items-center justify-between gap-2 text-sm">
//                     <span className="truncate text-muted">{user.full_name}</span>
//                     <button className="cursor-pointer text-amber" onClick={onLogout}>Log out</button>
//                 </div>
//             </aside>

//             <main className="flex min-h-0 flex-1 flex-col">
//                 <div className="flex-1 overflow-y-auto p-4" aria-live="polite">
//                     <div className="mx-auto max-w-2xl space-y-4">
//                         {!shown.length && (
//                             <div className="space-y-3 pt-16 text-center">
//                                 <h1 className="text-3xl font-bold">What can I do for you?</h1>
//                                 <div className="flex flex-wrap justify-center gap-2">
//                                     {['Explain REST APIs simply', 'Who made you?', 'Give me an interview tip'].map((q) => (
//                                         <button key={q} onClick={() => setDraft(q)} className="cursor-pointer rounded-full border border-line px-4 py-2 text-sm hover:border-amber">
//                                             {q}
//                                         </button>
//                                     ))}
//                                 </div>
//                             </div>
//                         )}
//                         {shown.map((m, i) => (
//                             <div key={i} className={`motion-safe:animate-enter ${m.role === 'user' ? 'ml-auto w-fit max-w-[85%] rounded-2xl bg-panel px-4 py-2.5' : ''}`}>
//                                 <p className="whitespace-pre-wrap wrap-break-word">{m.content}</p>
//                                 {m.role === 'assistant' && (
//                                     <div className="mt-1 flex gap-3 text-xs text-muted">
//                                         <span>{labels[m.source ?? ''] ?? m.source}</span>
//                                         <button className="cursor-pointer hover:text-amber" onClick={() => navigator.clipboard.writeText(m.content)}>
//                                             Copy
//                                         </button>
//                                     </div>
//                                 )}
//                             </div>
//                         ))}
//                         {pending && <VoiceMark active />}
//                         <div ref={end} />
//                     </div>
//                 </div>

//                 <div className="mx-auto w-full max-w-2xl space-y-2 p-4">
//                     {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
//                     <div className="flex items-end gap-2">
//                         <textarea
//                             className="field resize-none"
//                             rows={2}
//                             maxLength={2000}
//                             aria-label="Message"
//                             placeholder="Message ALICE"
//                             value={draft}
//                             onChange={(e) => setDraft(e.target.value)}
//                             onKeyDown={(e) => {
//                                 if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
//                                     e.preventDefault()
//                                     send()
//                                 }
//                             }}
//                         />
//                         <button className="btn" onClick={send} disabled={busy || !draft.trim()}>Send</button>
//                     </div>
//                 </div>
//             </main>
//         </div>
//     )
// }

import { useEffect, useRef, useState } from 'react'
import { api, type User } from './api'
import VoiceMark from './VoiceMark'
import { useVoice } from './useVoice'
import OpenButton from './OpenButton'

type Message = { role: string; content: string; source: string | null; action?: string | null }
type Conversation = { id: number; title: string }
type Reply = { conversation_id: number; reply: string; source: string; action?: string | null }

const labels: Record<string, string> = { llm: 'AI answer', local: 'Saved answer', error: 'Unavailable', tool: 'Local tool', action: 'Action' }

export default function Chat({ user, onLogout }: { user: User; onLogout: () => void }) {
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [currentId, setCurrentId] = useState<number | null>(null)
    const [messages, setMessages] = useState<Message[]>([])
    const [draft, setDraft] = useState('')
    const [pending, setPending] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const end = useRef<HTMLDivElement>(null)
    const [readAloud, setReadAloud] = useState(true)
    const voice = useVoice()
    const busy = loading || !!pending
    const locked = busy || voice.listening

    useEffect(() => {
        api<Conversation[]>('/conversations')
            .then(setConversations)
            .catch((e: Error) => setError(e.message))
    }, [])

    useEffect(() => {
        end.current?.scrollIntoView()
    }, [messages, pending])

    function newChat() {
        voice.stopSpeaking()
        setCurrentId(null)
        setMessages([])
        setError('')
    }

    async function open(id: number) {
        voice.stopSpeaking()
        setLoading(true)
        setError('')
        try {
            setMessages(await api<Message[]>(`/conversations/${id}/messages`))
            setCurrentId(id)
        } catch (e) {
            setError((e as Error).message)
        } finally {
            setLoading(false)
        }
    }

    async function send(spoken?: string) {
        const text = (spoken ?? draft).trim().slice(0, 2000)
        if (!text || busy) return
        setPending(text)
        if (spoken === undefined) setDraft('')
        setError('')
        try {
            const data = await api<Reply>('/chat', { message: text, conversation_id: currentId })
            setMessages((old) => [
                ...old,
                { role: 'user', content: text, source: null },
                { role: 'assistant', content: data.reply, source: data.source, action: data.action },
            ])
            if (readAloud) voice.speak(data.reply)
            if (currentId === null) {
                setCurrentId(data.conversation_id)
                setConversations((old) => [{ id: data.conversation_id, title: text.slice(0, 80) }, ...old])
            }
        } catch (e) {
            setError((e as Error).message)
            setDraft(text)
        } finally {
            setPending('')
        }
    }

    const shown = pending ? [...messages, { role: 'user', content: pending, source: null }] : messages

    return (
        <div className="flex h-dvh flex-col md:flex-row">
            <aside className="flex shrink-0 flex-col gap-3 bg-panel p-3 md:w-64">
                <button className="btn" onClick={newChat} disabled={locked}>New chat</button>
                <nav aria-label="Conversations" className="flex gap-1 overflow-x-auto md:flex-1 md:flex-col md:overflow-y-auto">
                    {conversations.map((c) => (
                        <button
                            key={c.id}
                            onClick={() => open(c.id)}
                            disabled={locked}
                            className={`max-w-48 shrink-0 cursor-pointer truncate rounded-lg px-3 py-2 text-left text-sm transition-colors md:max-w-none ${c.id === currentId ? 'bg-line' : 'text-muted hover:bg-graphite hover:text-paper'
                                }`}
                        >
                            {c.title}
                        </button>
                    ))}
                </nav>
                <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate text-muted">{user.full_name}</span>
                    <button className="cursor-pointer text-amber" onClick={onLogout}>Log out</button>
                </div>
            </aside>

            <main className="flex min-h-0 flex-1 flex-col">
                <div className="flex-1 overflow-y-auto p-4" aria-live="polite">
                    <div className="mx-auto max-w-2xl space-y-4">
                        {!shown.length && (
                            <div className="space-y-3 pt-16 text-center">
                                <h1 className="text-3xl font-bold">What can I do for you?</h1>
                                <div className="flex flex-wrap justify-center gap-2">
                                    {['Explain REST APIs simply', 'Who made you?', 'Give me an interview tip'].map((q) => (
                                        <button key={q} onClick={() => setDraft(q)} className="cursor-pointer rounded-full border border-line px-4 py-2 text-sm hover:border-amber">
                                            {q}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                        {shown.map((m, i) => (
                            <div key={i} className={`motion-safe:animate-enter ${m.role === 'user' ? 'ml-auto w-fit max-w-[85%] rounded-2xl bg-panel px-4 py-2.5' : ''}`}>
                                <p className="whitespace-pre-wrap wrap-break-word">{m.content}</p>
                                {m.action && <OpenButton app={m.action} />}
                                {m.role === 'assistant' && (
                                    <div className="mt-1 flex gap-3 text-xs text-muted">
                                        <span>{labels[m.source ?? ''] ?? m.source}</span>
                                        <button className="cursor-pointer hover:text-amber" onClick={() => navigator.clipboard.writeText(m.content)}>
                                            Copy
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                        {pending && <VoiceMark active />}
                        <div ref={end} />
                    </div>
                </div>

                <div className="mx-auto w-full max-w-2xl space-y-2 p-4">
                    {(error || voice.voiceError) && (
                        <p role="alert" className="text-sm text-red-300">{error || voice.voiceError}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
                        {(voice.listening || voice.speaking) && <VoiceMark active />}
                        <span role="status">{voice.listening ? 'Listening…' : voice.speaking ? 'Speaking…' : ''}</span>
                        {voice.speaking && (
                            <button className="cursor-pointer text-amber" onClick={voice.stopSpeaking}>Stop</button>
                        )}
                        <label className="ml-auto flex items-center gap-2">
                            <input
                                type="checkbox"
                                className="accent-amber"
                                checked={readAloud}
                                onChange={(e) => {
                                    setReadAloud(e.target.checked)
                                    if (!e.target.checked) voice.stopSpeaking()
                                }}
                            />
                            Read replies aloud
                        </label>
                    </div>
                    {!voice.supported && <p className="text-sm text-muted">Voice input needs Chrome or Edge. You can type instead.</p>}
                    <div className="flex items-end gap-2">
                        <textarea
                            className="field resize-none"
                            rows={2}
                            maxLength={2000}
                            aria-label="Message"
                            placeholder="Message ALICE"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                                    e.preventDefault()
                                    if (!locked) send()
                                }
                            }}
                        />
                        {voice.supported && (
                            <button className="btn" onClick={() => (voice.listening ? voice.stopListening() : voice.listen(send))} disabled={busy}>
                                {voice.listening ? 'Cancel' : 'Speak'}
                            </button>
                        )}
                        <button className="btn" onClick={() => send()} disabled={locked || !draft.trim()}>Send</button>
                    </div>
                </div>
            </main>
        </div>
    )
}