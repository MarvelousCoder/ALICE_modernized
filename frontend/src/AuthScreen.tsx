// import { useState, type SubmitEvent } from 'react'
// import Alert from '@mui/material/Alert'
// import Button from '@mui/material/Button'
// import IconButton from '@mui/material/IconButton'
// import InputAdornment from '@mui/material/InputAdornment'
// import TextField, { type TextFieldProps } from '@mui/material/TextField'
// import BadgeIcon from '@mui/icons-material/BadgeOutlined'
// import EmailIcon from '@mui/icons-material/EmailOutlined'
// import LockIcon from '@mui/icons-material/LockOutlined'
// import PersonIcon from '@mui/icons-material/PersonOutlined'
// import Visibility from '@mui/icons-material/VisibilityOutlined'
// import VisibilityOff from '@mui/icons-material/VisibilityOffOutlined'
// import { api, type User } from './api'
// import Logo from './Logo'
// import PasswordStrength from './PasswordStrength'
// import ThemeToggle from './ThemeToggle'

// type InputProps = TextFieldProps & { icon: React.ReactNode; end?: React.ReactNode; rules?: React.InputHTMLAttributes<HTMLInputElement> }

// function Input({ icon, end, rules, ...props }: InputProps) {
//     return (
//         <TextField
//             {...props}
//             required
//             fullWidth
//             slotProps={{
//                 htmlInput: rules,
//                 input: {
//                     startAdornment: <InputAdornment position="start">{icon}</InputAdornment>,
//                     endAdornment: end && <InputAdornment position="end">{end}</InputAdornment>,
//                 },
//             }}
//         />
//     )
// }

// export default function AuthScreen({ onLogin }: { onLogin: (user: User) => void }) {
//     const [isSignup, setIsSignup] = useState(false)
//     const [showPassword, setShowPassword] = useState(false)
//     const [error, setError] = useState('')
//     const [busy, setBusy] = useState(false)
//     const [slow, setSlow] = useState(false)
//     const [password, setPassword] = useState('')
//     const [confirm, setConfirm] = useState('')
//     const [capsLock, setCapsLock] = useState(false)
//     const mismatch = confirm !== '' && confirm !== password
//     const passwordType = showPassword ? 'text' : 'password'

//     const eye = (
//         <IconButton edge="end" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
//             {showPassword ? <VisibilityOff /> : <Visibility />}
//         </IconButton>
//     )

//     async function submit(event: SubmitEvent<HTMLFormElement>) {
//         event.preventDefault()
//         const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>
//         if (isSignup && form.password !== form.confirm) {
//             setError('The two passwords do not match.')
//             return
//         }
//         setBusy(true)
//         setError('')
//         const timer = setTimeout(() => setSlow(true), 4000)
//         try {
//             if (isSignup) await api('/auth/register', form)
//             const { access_token } = await api<{ access_token: string }>('/auth/login', form)
//             localStorage.setItem('token', access_token)
//             onLogin(await api<User>('/auth/me'))
//         } catch (e) {
//             setError((e as Error).message)
//         } finally {
//             clearTimeout(timer)
//             setSlow(false)
//             setBusy(false)
//         }
//     }

//     return (
//         <main className="relative isolate grid min-h-dvh place-items-center overflow-hidden px-4 py-16">
//             <div aria-hidden className="absolute inset-0 -z-10">
//                 <div className="absolute -top-32 -left-24 size-128 rounded-full bg-amber/40 blur-3xl motion-safe:animate-drift" />
//                 <div className="absolute -right-24 -bottom-40 size-144 rounded-full bg-orange-700/35 blur-3xl motion-safe:animate-drift [animation-delay:-8s]" />
//                 <div className="absolute top-1/2 left-2/3 size-64 rounded-full bg-amber-300/25 blur-3xl motion-safe:animate-drift [animation-delay:-4s]" />
//             </div>
//             <div className="absolute top-4 right-4"><ThemeToggle /></div>

//             <section className="w-full max-w-md space-y-6 rounded-3xl border border-paper/15 bg-panel/60 p-6 shadow-2xl backdrop-blur-2xl motion-safe:animate-enter sm:p-8">
//                 <header className="flex flex-col items-center gap-2 text-center">
//                     <Logo className="size-16 transition-transform duration-300 hover:scale-110 hover:-rotate-6" />
//                     <h1 className="text-4xl font-bold tracking-tight">ALICE</h1>
//                     <p className="text-muted">Ask by voice or text. ALICE answers and gets things done.</p>
//                 </header>

//                 <div className="relative grid grid-cols-2 rounded-xl border border-line p-1">
//                     <span aria-hidden className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-amber transition-transform duration-300 ${isSignup ? 'translate-x-full' : ''}`} />
//                     {[false, true].map((signup) => (
//                         <button
//                             key={String(signup)}
//                             type="button"
//                             disabled={busy}
//                             aria-pressed={isSignup === signup}
//                             onClick={() => { setIsSignup(signup); setError(''); setPassword(''); setConfirm('') }}
//                             className={`relative cursor-pointer py-2 font-semibold transition-colors ${isSignup === signup ? 'text-stone-900' : 'text-muted hover:text-paper'}`}
//                         >
//                             {signup ? 'Sign up' : 'Log in'}
//                         </button>
//                     ))}
//                 </div>

//                 <form
//                     key={String(isSignup)}
//                     onSubmit={submit}
//                     onChange={() => setError('')}
//                     onKeyUp={(e) => setCapsLock(e.getModifierState?.('CapsLock') ?? false)}
//                     className="flex flex-col gap-4 motion-safe:animate-enter"
//                 >
//                     {isSignup && (
//                         <>
//                             <Input label="Full name" name="full_name" autoComplete="name" icon={<BadgeIcon />} rules={{ minLength: 2, maxLength: 80 }} />
//                             <Input label="Email" name="email" type="email" autoComplete="email" icon={<EmailIcon />} />
//                         </>
//                     )}
//                     <Input label="Username" name="username" autoComplete="username" icon={<PersonIcon />} helperText={isSignup && 'Letters, numbers and _'} rules={{ minLength: 3, maxLength: 30, pattern: '[A-Za-z0-9_]+' }} />
//                     <Input label="Password" name="password" type={passwordType} autoComplete={isSignup ? 'new-password' : 'current-password'} icon={<LockIcon />} end={eye} value={password} onChange={(e) => setPassword(e.target.value)} rules={{ minLength: 8, maxLength: 128 }} />
//                     {capsLock && <p role="status" className="text-sm text-link">Caps Lock is on</p>}
//                     {isSignup && (
//                         <>
//                             <PasswordStrength password={password} />
//                             <Input
//                                 label="Confirm password" name="confirm" type={passwordType} autoComplete="new-password" icon={<LockIcon />}
//                                 value={confirm} onChange={(e) => setConfirm(e.target.value)} error={mismatch}
//                                 helperText={confirm && (mismatch ? 'Passwords do not match yet' : 'Passwords match')}
//                             />
//                         </>
//                     )}

//                     {error && <Alert severity="error" variant="filled">{error}</Alert>}
//                     <Button type="submit" variant="contained" size="large" loading={busy} loadingPosition="start">
//                         {isSignup ? 'Create account' : 'Log in'}
//                     </Button>
//                     {slow && <p role="status" className="text-center text-sm text-muted">Waking the server. This can take about a minute.</p>}
//                 </form>
//             </section>
//         </main>
//     )
// }

// NOTE: Change 2

// import { useState, type SubmitEvent } from 'react'
// import Alert from '@mui/material/Alert'
// import Button from '@mui/material/Button'
// import IconButton from '@mui/material/IconButton'
// import InputAdornment from '@mui/material/InputAdornment'
// import TextField, { type TextFieldProps } from '@mui/material/TextField'
// import BadgeIcon from '@mui/icons-material/BadgeOutlined'
// import EmailIcon from '@mui/icons-material/EmailOutlined'
// import LockIcon from '@mui/icons-material/LockOutlined'
// import PersonIcon from '@mui/icons-material/PersonOutlined'
// import Visibility from '@mui/icons-material/VisibilityOutlined'
// import VisibilityOff from '@mui/icons-material/VisibilityOffOutlined'
// import { api, type User } from './api'
// import Logo from './Logo'
// import PasswordStrength from './PasswordStrength'
// import ThemeToggle from './ThemeToggle'

// type InputProps = TextFieldProps & { icon: React.ReactNode; end?: React.ReactNode; rules?: React.InputHTMLAttributes<HTMLInputElement> }

// function Input({ icon, end, rules, ...props }: InputProps) {
//     return (
//         <TextField
//             {...props}
//             required
//             fullWidth
//             slotProps={{
//                 htmlInput: rules,
//                 input: {
//                     startAdornment: <InputAdornment position="start">{icon}</InputAdornment>,
//                     endAdornment: end && <InputAdornment position="end">{end}</InputAdornment>,
//                 },
//             }}
//         />
//     )
// }

// export default function AuthScreen({ onLogin }: { onLogin: (user: User) => void }) {
//     const [isSignup, setIsSignup] = useState(false)
//     const [showPassword, setShowPassword] = useState(false)
//     const [error, setError] = useState('')
//     const [busy, setBusy] = useState(false)
//     const [slow, setSlow] = useState(false)
//     const [password, setPassword] = useState('')
//     const [confirm, setConfirm] = useState('')
//     const [capsLock, setCapsLock] = useState(false)
//     const mismatch = confirm !== '' && confirm !== password
//     const passwordType = showPassword ? 'text' : 'password'

//     const eye = (
//         <IconButton edge="end" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
//             {showPassword ? <VisibilityOff /> : <Visibility />}
//         </IconButton>
//     )

//     async function submit(event: SubmitEvent<HTMLFormElement>) {
//         event.preventDefault()
//         const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>
//         if (isSignup && form.password !== form.confirm) {
//             setError('The two passwords do not match.')
//             return
//         }
//         setBusy(true)
//         setError('')
//         const timer = setTimeout(() => setSlow(true), 4000)
//         try {
//             if (isSignup) await api('/auth/register', form)
//             const { access_token } = await api<{ access_token: string }>('/auth/login', form)
//             localStorage.setItem('token', access_token)
//             onLogin(await api<User>('/auth/me'))
//         } catch (e) {
//             setError((e as Error).message)
//         } finally {
//             clearTimeout(timer)
//             setSlow(false)
//             setBusy(false)
//         }
//     }

//     return (
//         <main className="relative isolate grid min-h-dvh place-items-center overflow-hidden px-4 py-6">
//             <div aria-hidden className="absolute inset-0 -z-10">
//                 <div className="absolute -top-32 -left-24 size-128 rounded-full bg-amber/40 blur-3xl motion-safe:animate-drift" />
//                 <div className="absolute -right-24 -bottom-40 size-144 rounded-full bg-orange-700/35 blur-3xl motion-safe:animate-drift [animation-delay:-8s]" />
//                 <div className="absolute top-1/2 left-2/3 size-64 rounded-full bg-amber-300/25 blur-3xl motion-safe:animate-drift [animation-delay:-4s]" />
//             </div>
//             <div className="absolute top-4 right-4"><ThemeToggle /></div>

//             <div className="grid w-full max-w-lg items-center gap-6 lg:max-w-5xl lg:grid-cols-[1fr_32rem] lg:gap-16">
//                 <header className="flex flex-col items-center gap-2 text-center lg:items-start lg:gap-4 lg:text-left">
//                     <div className="flex items-center gap-3 lg:flex-col lg:items-start lg:gap-4">
//                         <Logo className="size-12 transition-transform duration-300 hover:scale-110 hover:-rotate-6 lg:size-20" />
//                         <h1 className="text-4xl font-bold tracking-tight lg:text-6xl">ALICE</h1>
//                     </div>
//                     <p className="text-muted lg:max-w-sm lg:text-xl">Ask by voice or text. ALICE answers and gets things done.</p>
//                 </header>

//                 <section className="w-full space-y-6 rounded-3xl border border-paper/15 bg-panel/60 p-6 shadow-2xl backdrop-blur-2xl motion-safe:animate-enter sm:p-8">
//                     <div className="relative grid grid-cols-2 rounded-xl border border-line p-1">
//                         <span aria-hidden className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-amber transition-transform duration-300 ${isSignup ? 'translate-x-full' : ''}`} />
//                         {[false, true].map((signup) => (
//                             <button
//                                 key={String(signup)}
//                                 type="button"
//                                 disabled={busy}
//                                 aria-pressed={isSignup === signup}
//                                 onClick={() => { setIsSignup(signup); setError(''); setPassword(''); setConfirm('') }}
//                                 className={`relative cursor-pointer py-2 font-semibold transition-colors ${isSignup === signup ? 'text-stone-900' : 'text-muted hover:text-paper'}`}
//                             >
//                                 {signup ? 'Sign up' : 'Log in'}
//                             </button>
//                         ))}
//                     </div>

//                     <form
//                         key={String(isSignup)}
//                         onSubmit={submit}
//                         onChange={() => setError('')}
//                         onKeyUp={(e) => setCapsLock(e.getModifierState?.('CapsLock') ?? false)}
//                         className={`grid items-start gap-4 motion-safe:animate-enter ${isSignup ? 'sm:grid-cols-2' : ''}`}
//                     >
//                         {isSignup && (
//                             <>
//                                 <Input label="Full name" name="full_name" autoComplete="name" icon={<BadgeIcon />} rules={{ minLength: 2, maxLength: 80 }} />
//                                 <Input label="Email" name="email" type="email" autoComplete="email" icon={<EmailIcon />} />
//                             </>
//                         )}
//                         <Input className={isSignup ? 'sm:col-span-2' : ''} label="Username" name="username" autoComplete="username" icon={<PersonIcon />} helperText={isSignup && 'Letters, numbers and _'} rules={{ minLength: 3, maxLength: 30, pattern: '[A-Za-z0-9_]+' }} />
//                         <Input label="Password" name="password" type={passwordType} autoComplete={isSignup ? 'new-password' : 'current-password'} icon={<LockIcon />} end={eye} value={password} onChange={(e) => setPassword(e.target.value)} helperText={capsLock && <span role="status" className="text-link">Caps Lock is on</span>} rules={{ minLength: 8, maxLength: 128 }} />
//                         {isSignup && (
//                             <>
//                                 <Input
//                                     label="Confirm password" name="confirm" type={passwordType} autoComplete="new-password" icon={<LockIcon />}
//                                     value={confirm} onChange={(e) => setConfirm(e.target.value)} error={mismatch}
//                                     helperText={confirm && (mismatch ? 'Passwords do not match yet' : 'Passwords match')}
//                                 />
//                                 <div className="sm:col-span-2"><PasswordStrength password={password} /></div>
//                             </>
//                         )}

//                         {error && <Alert className="col-span-full" severity="error" variant="filled">{error}</Alert>}
//                         <Button className="col-span-full" type="submit" variant="contained" size="large" loading={busy} loadingPosition="start">
//                             {isSignup ? 'Create account' : 'Log in'}
//                         </Button>
//                         {slow && <p role="status" className="col-span-full text-center text-sm text-muted">Waking the server. This can take about a minute.</p>}
//                     </form>
//                 </section>
//             </div>
//         </main>
//     )
// }

import { useState, type SubmitEvent } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import TextField, { type TextFieldProps } from '@mui/material/TextField'
import BadgeIcon from '@mui/icons-material/BadgeOutlined'
import EmailIcon from '@mui/icons-material/EmailOutlined'
import LockIcon from '@mui/icons-material/LockOutlined'
import PersonIcon from '@mui/icons-material/PersonOutlined'
import Visibility from '@mui/icons-material/VisibilityOutlined'
import VisibilityOff from '@mui/icons-material/VisibilityOffOutlined'
import { api, type User } from './api'
import Logo from './Logo'
import PasswordStrength from './PasswordStrength'
import ThemeToggle from './ThemeToggle'

type InputProps = TextFieldProps & { icon: React.ReactNode; end?: React.ReactNode; rules?: React.InputHTMLAttributes<HTMLInputElement> }

function Input({ icon, end, rules, ...props }: InputProps) {
    return (
        <TextField
            {...props}
            required
            fullWidth
            slotProps={{
                htmlInput: rules,
                input: {
                    startAdornment: <InputAdornment position="start">{icon}</InputAdornment>,
                    endAdornment: end && <InputAdornment position="end">{end}</InputAdornment>,
                },
            }}
        />
    )
}

export default function AuthScreen({ onLogin }: { onLogin: (user: User) => void }) {
    const [isSignup, setIsSignup] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)
    const [slow, setSlow] = useState(false)
    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [capsLock, setCapsLock] = useState(false)
    const mismatch = confirm !== '' && confirm !== password
    const passwordType = showPassword ? 'text' : 'password'

    const eye = (
        <IconButton edge="end" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
            {showPassword ? <VisibilityOff /> : <Visibility />}
        </IconButton>
    )

    async function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>
        if (isSignup && form.password !== form.confirm) {
            setError('The two passwords do not match.')
            return
        }
        setBusy(true)
        setError('')
        const timer = setTimeout(() => setSlow(true), 4000)
        try {
            if (isSignup) await api('/auth/register', form)
            const { access_token } = await api<{ access_token: string }>('/auth/login', form)
            localStorage.setItem('token', access_token)
            onLogin(await api<User>('/auth/me'))
        } catch (e) {
            setError((e as Error).message)
        } finally {
            clearTimeout(timer)
            setSlow(false)
            setBusy(false)
        }
    }

    return (
        <main className="relative isolate grid min-h-dvh overflow-hidden lg:grid-cols-[1.1fr_1fr]">
            <div aria-hidden className="absolute inset-0 -z-10">
                <div className="absolute -top-32 -left-24 size-128 rounded-full bg-amber/40 blur-3xl motion-safe:animate-drift" />
                <div className="absolute -right-24 -bottom-40 size-144 rounded-full bg-orange-700/35 blur-3xl motion-safe:animate-drift [animation-delay:-8s]" />
                <div className="absolute top-1/2 left-1/2 size-80 rounded-full bg-amber-300/25 blur-3xl motion-safe:animate-drift [animation-delay:-4s]" />
            </div>
            <div className="absolute top-4 right-4 z-10"><ThemeToggle /></div>

            <header className="flex flex-col items-center justify-center gap-4 px-6 pt-16 text-center lg:items-start lg:justify-between lg:gap-8 lg:p-12 lg:text-left">
                <div className="flex items-center gap-3">
                    <Logo className="size-12" />
                    <span className="text-2xl font-bold tracking-tight">ALICE</span>
                </div>

                <div className="space-y-4">
                    <h1 className="max-w-xl text-3xl font-bold tracking-tight lg:text-6xl">Just ask. ALICE takes it from there.</h1>
                    <p className="max-w-md text-muted lg:text-xl">Ask by voice or text. ALICE answers and gets things done.</p>
                </div>

                <div aria-hidden className="hidden w-full max-w-md flex-col gap-3 lg:flex">
                    <p className="self-end rounded-2xl rounded-br-sm bg-amber px-4 py-3 text-stone-900">Explain REST in one line.</p>
                    <p className="self-start rounded-2xl rounded-bl-sm border border-paper/15 bg-panel/50 px-4 py-3 backdrop-blur-xl">A style of web API that works on resources through standard HTTP methods.</p>
                </div>
            </header>

            <section className="flex items-center justify-center px-4 py-10 lg:border-l lg:border-paper/15 lg:bg-panel/50 lg:px-12 lg:py-16 lg:backdrop-blur-2xl">
                <div className="w-full max-w-lg space-y-6 rounded-3xl border border-paper/15 bg-panel/60 p-6 backdrop-blur-2xl motion-safe:animate-enter sm:p-8 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
                    <div className="relative grid grid-cols-2 rounded-xl border border-line p-1">
                        <span aria-hidden className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-amber transition-transform duration-300 ${isSignup ? 'translate-x-full' : ''}`} />
                        {[false, true].map((signup) => (
                            <button
                                key={String(signup)}
                                type="button"
                                disabled={busy}
                                aria-pressed={isSignup === signup}
                                onClick={() => { setIsSignup(signup); setError(''); setPassword(''); setConfirm('') }}
                                className={`relative cursor-pointer py-2 font-semibold transition-colors ${isSignup === signup ? 'text-stone-900' : 'text-muted hover:text-paper'}`}
                            >
                                {signup ? 'Sign up' : 'Log in'}
                            </button>
                        ))}
                    </div>

                    <form
                        key={String(isSignup)}
                        onSubmit={submit}
                        onChange={() => setError('')}
                        onKeyUp={(e) => setCapsLock(e.getModifierState?.('CapsLock') ?? false)}
                        className={`grid items-start gap-4 motion-safe:animate-enter ${isSignup ? 'sm:grid-cols-2' : ''}`}
                    >
                        {isSignup && (
                            <>
                                <Input label="Full name" name="full_name" autoComplete="name" icon={<BadgeIcon />} rules={{ minLength: 2, maxLength: 80 }} />
                                <Input label="Email" name="email" type="email" autoComplete="email" icon={<EmailIcon />} />
                            </>
                        )}
                        <Input className={isSignup ? 'sm:col-span-2' : ''} label="Username" name="username" autoComplete="username" icon={<PersonIcon />} helperText={isSignup && 'Letters, numbers and _'} rules={{ minLength: 3, maxLength: 30, pattern: '[A-Za-z0-9_]+' }} />
                        <Input label="Password" name="password" type={passwordType} autoComplete={isSignup ? 'new-password' : 'current-password'} icon={<LockIcon />} end={eye} value={password} onChange={(e) => setPassword(e.target.value)} helperText={capsLock && <span role="status" className="text-link">Caps Lock is on</span>} rules={{ minLength: 8, maxLength: 128 }} />
                        {isSignup && (
                            <>
                                <Input
                                    label="Confirm password" name="confirm" type={passwordType} autoComplete="new-password" icon={<LockIcon />}
                                    value={confirm} onChange={(e) => setConfirm(e.target.value)} error={mismatch}
                                    helperText={confirm && (mismatch ? 'Passwords do not match yet' : 'Passwords match')}
                                />
                                <div className="sm:col-span-2"><PasswordStrength password={password} /></div>
                            </>
                        )}

                        {error && <Alert className="col-span-full" severity="error" variant="filled">{error}</Alert>}
                        <Button className="col-span-full" type="submit" variant="contained" size="large" loading={busy} loadingPosition="start">
                            {isSignup ? 'Create account' : 'Log in'}
                        </Button>
                        {slow && <p role="status" className="col-span-full text-center text-sm text-muted">Waking the server. This can take about a minute.</p>}
                    </form>
                </div>
            </section>
        </main>
    )
}