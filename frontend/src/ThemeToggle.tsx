import { useState } from 'react'
import { flushSync } from 'react-dom'
import IconButton from '@mui/material/IconButton'
import DarkModeIcon from '@mui/icons-material/DarkModeOutlined'
import LightModeIcon from '@mui/icons-material/LightModeOutlined'

export default function ThemeToggle() {
    const [theme, setTheme] = useState(() => document.documentElement.dataset.theme)
    const next = theme === 'light' ? 'dark' : 'light'

    function toggle() {
        const root = document.documentElement
        const apply = () => {
            root.dataset.theme = next
            localStorage.setItem('theme', next)
            flushSync(() => setTheme(next))
        }
        if (!document.startViewTransition) return apply()
        root.classList.add('theme-switching')
        document.startViewTransition(apply).finished.finally(() => root.classList.remove('theme-switching'))
    }

    return (
        <IconButton onClick={toggle} aria-label={`Switch to ${next} theme`} sx={{ color: 'var(--fg)' }}>
            {theme === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
        </IconButton>
    )
}