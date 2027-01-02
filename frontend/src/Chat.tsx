// import { useEffect, useRef, useState } from 'react'
// import { api, type User } from './api'
// import VoiceMark from './VoiceMark'
// import { useVoice } from './useVoice'
// import OpenButton from './OpenButton'
// import ConversationDialog from './ConversationDialog'
// import HelperStatus from './HelperStatus'

// type Message = { role: string; content: string; source: string | null; action?: string | null }
// type Conversation = { id: number; title: string }
// type Reply = { conversation_id: number; reply: string; source: string; action?: string | null }

// const labels: Record<string, string> = { llm: 'AI answer', local: 'Saved answer', error: 'Unavailable', tool: 'Local tool', action: 'Action' }

// export default function Chat({ user, onLogout }: { user: User; onLogout: () => void }) {
//     const [conversations, setConversations] = useState<Conversation[]>([])
//     const [currentId, setCurrentId] = useState<number | null>(null)
//     const [messages, setMessages] = useState<Message[]>([])
//     const [draft, setDraft] = useState('')
//     const [pending, setPending] = useState('')
//     const [loading, setLoading] = useState(false)
//     const [error, setError] = useState('')
//     const [dialog, setDialog] = useState<{ mode: 'rename' | 'delete'; target: Conversation } | null>(null)
//     const end = useRef<HTMLDivElement>(null)
//     const [readAloud, setReadAloud] = useState(true)
//     const voice = useVoice()
//     const busy = loading || !!pending
//     const locked = busy || voice.listening

//     useEffect(() => {
//         api<Conversation[]>('/conversations')
//             .then(setConversations)
//             .catch((e: Error) => setError(e.message))
//     }, [])

//     useEffect(() => {
//         end.current?.scrollIntoView()
//     }, [messages, pending])

//     function newChat() {
//         voice.stopSpeaking()
//         setCurrentId(null)
//         setMessages([])
//         setError('')
//     }

//     async function open(id: number) {
//         voice.stopSpeaking()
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

//     async function rename(c: Conversation, title: string) {
//         setDialog(null)
//         setError('')
//         try {
//             await api(`/conversations/${c.id}`, { title }, 'PATCH')
//             setConversations((old) => old.map((item) => (item.id === c.id ? { ...item, title } : item)))
//         } catch (e) {
//             setError((e as Error).message)
//         }
//     }

//     async function remove(c: Conversation) {
//         setDialog(null)
//         setError('')
//         try {
//             await api(`/conversations/${c.id}`, undefined, 'DELETE')
//             setConversations((old) => old.filter((item) => item.id !== c.id))
//             if (c.id === currentId) newChat()
//         } catch (e) {
//             setError((e as Error).message)
//         }
//       }

//     async function send(spoken?: string) {
//         const text = (spoken ?? draft).trim().slice(0, 2000)
//         if (!text || busy) return
//         setPending(text)
//         if (spoken === undefined) setDraft('')
//         setError('')
//         try {
//             const data = await api<Reply>('/chat', { message: text, conversation_id: currentId })
//             setMessages((old) => [
//                 ...old,
//                 { role: 'user', content: text, source: null },
//                 { role: 'assistant', content: data.reply, source: data.source, action: data.action },
//             ])
//             if (readAloud) voice.speak(data.reply)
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
//                 <button className="btn" onClick={newChat} disabled={locked}>New chat</button>
//                 <nav aria-label="Conversations" className="flex gap-1 overflow-x-auto md:flex-1 md:flex-col md:overflow-y-auto">
//                     {conversations.map((c) => (
//                         <div
//                             key={c.id}
//                             className={`flex shrink-0 items-center rounded-lg transition-colors ${c.id === currentId ? 'bg-line' : 'text-muted hover:bg-graphite hover:text-paper'
//                                 }`}
//                         >
//                             <button
//                                 onClick={() => open(c.id)}
//                                 disabled={locked}
//                                 className="max-w-40 flex-1 cursor-pointer truncate px-3 py-2 text-left text-sm md:max-w-none"
//                             >
//                                 {c.title}
//                             </button>
//                             <button onClick={() => setDialog({ mode: 'rename', target: c })} disabled={locked} aria-label={`Rename ${c.title}`} title="Rename" className="cursor-pointer px-1.5 hover:text-amber">
//                                 ✎
//                             </button>
//                             <button onClick={() => setDialog({ mode: 'delete', target: c })} disabled={locked} aria-label={`Delete ${c.title}`} title="Delete" className="cursor-pointer px-1.5 pr-3 hover:text-red-300">
//                                 ✕
//                             </button>
//                         </div>
//                     ))}
//                 </nav>
//                 <HelperStatus />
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
//                                 {m.action && <OpenButton app={m.action} />}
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
//                     {(error || voice.voiceError) && (
//                         <p role="alert" className="text-sm text-red-300">{error || voice.voiceError}</p>
//                     )}
//                     <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
//                         {(voice.listening || voice.speaking) && <VoiceMark active />}
//                         <span role="status">{voice.listening ? 'Listening…' : voice.speaking ? 'Speaking…' : ''}</span>
//                         {voice.speaking && (
//                             <button className="cursor-pointer text-amber" onClick={voice.stopSpeaking}>Stop</button>
//                         )}
//                         <label className="ml-auto flex items-center gap-2">
//                             <input
//                                 type="checkbox"
//                                 className="accent-amber"
//                                 checked={readAloud}
//                                 onChange={(e) => {
//                                     setReadAloud(e.target.checked)
//                                     if (!e.target.checked) voice.stopSpeaking()
//                                 }}
//                             />
//                             Read replies aloud
//                         </label>
//                     </div>
//                     {!voice.supported && <p className="text-sm text-muted">Voice input needs Chrome or Edge. You can type instead.</p>}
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
//                                     if (!locked) send()
//                                 }
//                             }}
//                         />
//                         {voice.supported && (
//                             <button className="btn" onClick={() => (voice.listening ? voice.stopListening() : voice.listen(send))} disabled={busy}>
//                                 {voice.listening ? 'Cancel' : 'Speak'}
//                             </button>
//                         )}
//                         <button className="btn" onClick={() => send()} disabled={locked || !draft.trim()}>Send</button>
//                     </div>
//                 </div>
//             </main>
//             {dialog && (
//                 <ConversationDialog
//                     mode={dialog.mode}
//                     title={dialog.target.title}
//                     onCancel={() => setDialog(null)}
//                     onConfirm={(title) => (dialog.mode === 'rename' ? rename(dialog.target, title) : remove(dialog.target))}
//                 />
//             )}
//         </div>
//     )
// }


import { useEffect, useRef, useState } from 'react'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import AddIcon from '@mui/icons-material/Add'
import BellIcon from '@mui/icons-material/NotificationsNoneOutlined'
import CameraIcon from '@mui/icons-material/PhotoCameraOutlined'
import CheckIcon from '@mui/icons-material/Check'
import CopyIcon from '@mui/icons-material/ContentCopyOutlined'
import DeleteIcon from '@mui/icons-material/DeleteOutlined'
import EditIcon from '@mui/icons-material/EditOutlined'
import LogoutIcon from '@mui/icons-material/Logout'
import MenuIcon from '@mui/icons-material/Menu'
import MicIcon from '@mui/icons-material/MicNoneOutlined'
import NoteIcon from '@mui/icons-material/StickyNote2Outlined'
import PlayIcon from '@mui/icons-material/SmartDisplayOutlined'
import SendIcon from '@mui/icons-material/ArrowUpward'
import SoundOffIcon from '@mui/icons-material/VolumeOffOutlined'
import SoundOnIcon from '@mui/icons-material/VolumeUpOutlined'
import StopIcon from '@mui/icons-material/Stop'
import { api, type User } from './api'
import VoiceMark from './VoiceMark'
import { useVoice } from './useVoice'
import OpenButton from './OpenButton'
import ConversationDialog from './ConversationDialog'
import HelperStatus from './HelperStatus'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'

type Message = { role: string; content: string; source: string | null; action?: string | null }
type Conversation = { id: number; title: string }
type Reply = { conversation_id: number; reply: string; source: string; action?: string | null }

const suggestions = [
    { text: 'Take ss', icon: <CameraIcon /> },
    { text: 'Take a note buy milk', icon: <NoteIcon /> },
    { text: 'Remind me to drink water in 5 minutes', icon: <BellIcon /> },
    { text: 'Search YouTube for lo-fi music', icon: <PlayIcon /> },
]

const labels: Record<string, string> = { llm: 'AI answer', local: 'Saved answer', error: 'Unavailable', tool: 'Local tool', action: 'Action' }

export default function Chat({ user, onLogout }: { user: User; onLogout: () => void }) {
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [currentId, setCurrentId] = useState<number | null>(null)
    const [messages, setMessages] = useState<Message[]>([])
    const [draft, setDraft] = useState('')
    const [pending, setPending] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [dialog, setDialog] = useState<{ mode: 'rename' | 'delete'; target: Conversation } | null>(null)
    const [menuOpen, setMenuOpen] = useState(false)
    const [copied, setCopied] = useState<number | null>(null)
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
        end.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, pending])

    function newChat() {
        voice.stopSpeaking()
        setMenuOpen(false)
        setCurrentId(null)
        setMessages([])
        setError('')
    }

    async function open(id: number) {
        voice.stopSpeaking()
        setMenuOpen(false)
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

    async function rename(c: Conversation, title: string) {
        setDialog(null)
        setError('')
        try {
            await api(`/conversations/${c.id}`, { title }, 'PATCH')
            setConversations((old) => old.map((item) => (item.id === c.id ? { ...item, title } : item)))
        } catch (e) {
            setError((e as Error).message)
        }
    }

    async function remove(c: Conversation) {
        setDialog(null)
        setError('')
        try {
            await api(`/conversations/${c.id}`, undefined, 'DELETE')
            setConversations((old) => old.filter((item) => item.id !== c.id))
            if (c.id === currentId) newChat()
        } catch (e) {
            setError((e as Error).message)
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
    const title = conversations.find((c) => c.id === currentId)?.title ?? 'New chat'
    const status = voice.listening ? 'Listening…' : voice.speaking ? 'Speaking…' : ''

    return (
        <div className="flex h-dvh overflow-hidden">
            {menuOpen && <button aria-label="Close menu" className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setMenuOpen(false)} />}

            <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col gap-3 border-r border-line bg-panel p-3 transition-all duration-300 md:visible md:static md:translate-x-0 ${menuOpen ? 'translate-x-0' : 'invisible -translate-x-full'}`}>
                <div className="flex items-center gap-2 px-1">
                    <Logo className="size-9" />
                    <span className="text-xl font-bold tracking-tight">ALICE</span>
                </div>
                <Button variant="contained" startIcon={<AddIcon />} onClick={newChat} disabled={locked}>New chat</Button>
                <nav aria-label="Conversations" className="flex flex-1 flex-col gap-1 overflow-y-auto">
                    {conversations.map((c) => (
                        <div key={c.id} className={`group flex shrink-0 items-center rounded-xl pr-1 transition-colors ${c.id === currentId ? 'bg-amber/15 text-paper' : 'text-muted hover:bg-line/50 hover:text-paper'}`}>
                            <button onClick={() => open(c.id)} disabled={locked} className="min-w-0 flex-1 cursor-pointer truncate px-3 py-2.5 text-left text-sm">
                                {c.title}
                            </button>
                            <div className="flex md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
                                <IconButton size="small" color="inherit" disabled={locked} aria-label={`Rename ${c.title}`} onClick={() => setDialog({ mode: 'rename', target: c })}>
                                    <EditIcon fontSize="small" />
                                </IconButton>
                                <IconButton size="small" color="inherit" disabled={locked} aria-label={`Delete ${c.title}`} onClick={() => setDialog({ mode: 'delete', target: c })}>
                                    <DeleteIcon fontSize="small" />
                                </IconButton>
                            </div>
                        </div>
                    ))}
                </nav>
                <HelperStatus />
                <div className="flex items-center gap-2 border-t border-line pt-3 text-sm">
                    <span className="grid size-8 place-items-center rounded-full bg-amber font-bold text-stone-900">{user.full_name.charAt(0).toUpperCase()}</span>
                    <span className="min-w-0 flex-1 truncate">{user.full_name}</span>
                    <Tooltip title="Log out">
                        <IconButton color="inherit" aria-label="Log out" onClick={onLogout}><LogoutIcon fontSize="small" /></IconButton>
                    </Tooltip>
                </div>
            </aside>

            <main className="relative isolate flex min-w-0 flex-1 flex-col">
                <div aria-hidden className="pointer-events-none absolute -top-40 right-0 -z-10 size-120 rounded-full bg-amber/15 blur-3xl" />
                <header className="flex items-center gap-2 border-b border-line px-3 py-2">
                    <span className="md:hidden">
                        <IconButton color="inherit" aria-label="Open menu" onClick={() => setMenuOpen(true)}><MenuIcon /></IconButton>
                    </span>
                    <h2 className="min-w-0 flex-1 truncate font-semibold">{title}</h2>
                    <ThemeToggle />
                </header>

                <div className="flex-1 overflow-y-auto p-4" aria-live="polite">
                    <div className="mx-auto max-w-3xl space-y-5">
                        {!shown.length && (
                            <div className="space-y-4 pt-8 text-center motion-safe:animate-enter">
                                <Logo className="mx-auto size-16" />
                                <h1 className="text-3xl font-bold">Hi {user.full_name.split(' ')[0]}, what can I do for you?</h1>
                                <div className="grid gap-3 text-left sm:grid-cols-2">
                                    {suggestions.map(({ text, icon }) => (
                                        <button key={text} onClick={() => setDraft(text)} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-line bg-panel/60 p-4 text-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-amber hover:shadow-lg">
                                            <span className="text-link">{icon}</span>
                                            {text}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                        {shown.map((m, i) => (
                            <div key={i} className={`flex gap-3 motion-safe:animate-enter ${m.role === 'user' ? 'justify-end' : ''}`}>
                                {m.role === 'assistant' && <Logo className="mt-1 size-8 shrink-0" />}
                                <div className={`min-w-0 max-w-[85%] rounded-2xl px-4 py-3 ${m.role === 'user' ? 'rounded-br-sm bg-amber text-stone-900' : 'rounded-tl-sm border border-line bg-panel'}`}>
                                    <p className="whitespace-pre-wrap wrap-break-word">{m.content}</p>
                                    {m.action && <OpenButton app={m.action} />}
                                    {m.role === 'assistant' && (
                                        <div className="mt-2 flex items-center gap-1 text-xs text-muted">
                                            <span className="mr-2 rounded-full border border-line px-2 py-0.5">{labels[m.source ?? ''] ?? m.source}</span>
                                            <IconButton size="small" color="inherit" aria-label="Copy reply" onClick={() => navigator.clipboard.writeText(m.content).then(() => setCopied(i))}>
                                                {copied === i ? <CheckIcon fontSize="inherit" /> : <CopyIcon fontSize="inherit" />}
                                            </IconButton>
                                            <IconButton size="small" color="inherit" aria-label="Read this reply aloud" disabled={voice.listening} onClick={() => voice.speak(m.content)}>
                                                <SoundOnIcon fontSize="inherit" />
                                            </IconButton>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        {pending && <VoiceMark active />}
                        <div ref={end} />
                    </div>
                </div>

                <div className="mx-auto w-full max-w-3xl space-y-2 px-4 pb-4">
                    {(error || voice.voiceError) && <p role="alert" className="text-sm text-red-500">{error || voice.voiceError}</p>}
                    <div className="flex items-center gap-3 text-sm text-muted">
                        {status && <VoiceMark active />}
                        <span role="status">{status}</span>
                        {voice.speaking && <Button size="small" startIcon={<StopIcon />} onClick={voice.stopSpeaking}>Stop</Button>}
                    </div>
                    {!voice.supported && <p className="text-sm text-muted">Voice input needs Chrome or Edge. You can type instead.</p>}
                    <div className="flex items-end gap-1 rounded-3xl border border-line bg-panel/70 p-2 shadow-xl backdrop-blur-xl transition-colors focus-within:border-amber">
                        <Tooltip title={readAloud ? 'Spoken replies on' : 'Spoken replies off'}>
                            <IconButton color="inherit" aria-label="Read replies aloud" aria-pressed={readAloud} onClick={() => { setReadAloud(!readAloud); if (readAloud) voice.stopSpeaking() }}>
                                {readAloud ? <SoundOnIcon /> : <SoundOffIcon />}
                            </IconButton>
                        </Tooltip>
                        <textarea
                            className="min-w-0 flex-1 resize-none bg-transparent py-2 outline-none placeholder:text-muted"
                            rows={1}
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
                            <Tooltip title={voice.listening ? 'Cancel' : 'Speak'}>
                                <span>
                                    <IconButton
                                        aria-label={voice.listening ? 'Cancel voice input' : 'Speak'}
                                        className={voice.listening ? 'motion-safe:animate-pulse' : ''}
                                        sx={{ color: voice.listening ? '#f97316' : 'inherit' }}
                                        disabled={busy}
                                        onClick={() => (voice.listening ? voice.stopListening() : voice.listen(send))}
                                    >
                                        {voice.listening ? <StopIcon /> : <MicIcon />}
                                    </IconButton>
                                </span>
                            </Tooltip>
                        )}
                        <Button variant="contained" aria-label="Send" sx={{ minWidth: 40, width: 40, height: 40, borderRadius: '50%' }} disabled={locked || !draft.trim()} onClick={() => send()}>
                            <SendIcon fontSize="small" />
                        </Button>
                    </div>
                </div>
            </main>
            {dialog && (
                <ConversationDialog
                    mode={dialog.mode}
                    title={dialog.target.title}
                    onCancel={() => setDialog(null)}
                    onConfirm={(title) => (dialog.mode === 'rename' ? rename(dialog.target, title) : remove(dialog.target))}
                />
            )}
        </div>
    )
}