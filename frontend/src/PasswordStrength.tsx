import CheckIcon from '@mui/icons-material/CheckCircle'
import CircleIcon from '@mui/icons-material/RadioButtonUnchecked'

const levels = [
    { label: 'Weak', color: 'bg-red-500' },
    { label: 'Fair', color: 'bg-amber' },
    { label: 'Good', color: 'bg-yellow-500' },
    { label: 'Strong', color: 'bg-green-500' },
]

export default function PasswordStrength({ password }: { password: string }) {
    const checks = [
        { text: '8 or more characters', ok: password.length >= 8 },
        { text: 'Upper and lower case', ok: /[a-z]/.test(password) && /[A-Z]/.test(password) },
        { text: 'A number', ok: /\d/.test(password) },
        { text: 'A symbol', ok: /[^A-Za-z0-9]/.test(password) },
    ]
    const passed = checks.filter((check) => check.ok).length
    const score = !password ? 0 : password.length < 8 ? 1 : Math.max(passed, 1)

    return (
        <div className="space-y-2 text-sm">
            <div className="flex gap-1.5">
                {levels.map((level, index) => (
                    <span key={level.label} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${index < score ? levels[score - 1].color : 'bg-line'}`} />
                ))}
            </div>
            <p role="status" className="text-muted">Strength: {score ? levels[score - 1].label : 'not entered'}</p>
            <ul className="grid gap-1 text-muted sm:grid-cols-2">
                {checks.map((check) => (
                    <li key={check.text} className={`flex items-center gap-1.5 ${check.ok ? 'text-paper' : ''}`}>
                        {check.ok ? <CheckIcon fontSize="inherit" className="text-green-500" /> : <CircleIcon fontSize="inherit" />}
                        {check.text}
                    </li>
                ))}
            </ul>
        </div>
    )
}