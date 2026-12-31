import { useState, type SubmitEvent } from 'react'
import { api, type User } from './api'
import Field from './Field'
import VoiceMark from './VoiceMark'

const examples = ['“Open Notepad”', '“What is 18% of 2450?”', '“Explain REST APIs simply”']

export default function AuthScreen({ onLogin }: { onLogin: (user: User) => void }) {
    const [isSignup, setIsSignup] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)
    const passwordType = showPassword ? 'text' : 'password'

    async function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>
        if (isSignup && form.password !== form.confirm) {
            setError('The two passwords do not match.')
            return
        }
        setBusy(true)
        setError('')
        try {
            if (isSignup) await api('/auth/register', form)
            const { access_token } = await api<{ access_token: string }>('/auth/login', form)
            localStorage.setItem('token', access_token)
            onLogin(await api<User>('/auth/me'))
        } catch (e) {
            setError((e as Error).message)
        } finally {
            setBusy(false)
        }
    }

    return (
        <main className="grid min-h-dvh lg:grid-cols-[1.2fr_1fr]">
            <section className="flex flex-col justify-center gap-8 px-6 pt-10 lg:px-20 lg:py-10">
                <VoiceMark active={busy} />
                <div className="space-y-3">
                    <h1 className="text-6xl font-bold tracking-tight lg:text-8xl">ALICE</h1>
                    <p className="max-w-md text-lg text-muted">
                        Ask by voice or text. ALICE answers, and opens things on your computer.
                    </p>
                </div>
                <ul className="hidden space-y-2 border-l-2 border-amber pl-4 text-xl lg:block">
                    {examples.map((example) => (
                        <li key={example}>{example}</li>
                    ))}
                </ul>
            </section>

            <section className="flex items-center justify-center bg-panel p-6 max-lg:mt-8">
                <div className="w-full max-w-sm space-y-6">
                    <div className="grid grid-cols-2 border-b border-line">
                        {[false, true].map((signup) => (
                            <button
                                key={String(signup)}
                                type="button"
                                aria-pressed={isSignup === signup}
                                onClick={() => { setIsSignup(signup); setError('') }}
                                className={`-mb-px cursor-pointer border-b-2 py-2.5 font-semibold transition-colors ${isSignup === signup ? 'border-amber' : 'border-transparent text-muted hover:text-paper'
                                    }`}
                            >
                                {signup ? 'Sign up' : 'Log in'}
                            </button>
                        ))}
                    </div>

                    <form key={String(isSignup)} onSubmit={submit} className="space-y-4 motion-safe:animate-enter">
                        {isSignup && (
                            <>
                                <Field label="Full name" name="full_name" autoComplete="name" minLength={2} maxLength={80} />
                                <Field label="Email" name="email" type="email" autoComplete="email" />
                            </>
                        )}
                        <Field label="Username (letters, numbers, _)" name="username" autoComplete="username" minLength={3} maxLength={30} pattern="[A-Za-z0-9_]+" />
                        <Field label="Password (8 or more characters)" name="password" type={passwordType} autoComplete={isSignup ? 'new-password' : 'current-password'} minLength={8} maxLength={128} />
                        {isSignup && <Field label="Confirm password" name="confirm" type={passwordType} autoComplete="new-password" />}

                        <label className="flex items-center gap-2 text-sm text-muted">
                            <input type="checkbox" className="accent-amber" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
                            Show password
                        </label>

                        {error && (
                            <p role="alert" className="rounded-lg border border-red-400/40 bg-red-400/10 px-3 py-2 text-sm text-red-300">
                                {error}
                            </p>
                        )}
                        <button className="btn w-full" disabled={busy}>
                            {busy ? (isSignup ? 'Creating account…' : 'Logging in…') : isSignup ? 'Create account' : 'Log in'}
                        </button>
                    </form>
                </div>
            </section>
        </main>
    )
}