import { useEffect, useState } from 'react'
import { api } from './api'
import { femaleUtterance } from './useVoice'

export default function Reminders() {
    const [alerts, setAlerts] = useState<string[]>([])

    useEffect(() => {
        const timer = setInterval(async () => {
            const due = await api<string[]>('/reminders/due', undefined, 'POST').catch(() => [])
            if (!due.length) return
            setAlerts((old) => [...old, ...due])
            due.forEach((task) => {
                speechSynthesis.speak(femaleUtterance(`Reminder: ${task}`))
                if (window.Notification?.permission === 'granted') new Notification('ALICE reminder', { body: task })
            })
        }, 5000)
        return () => clearInterval(timer)
    }, [])

    if (!alerts.length) return null

    return (
        <div role="alert" className="fixed inset-x-4 top-4 z-50 mx-auto max-w-md rounded-lg border border-amber bg-panel p-4 text-paper shadow-2xl motion-safe:animate-enter">
            {alerts.map((task, index) => (
                <p key={index} className="wrap-anywhere">Reminder: {task}</p>
            ))}
            <div className="mt-3 flex gap-2">
                <button className="btn" onClick={() => setAlerts([])}>Dismiss</button>
                {window.Notification?.permission === 'default' && (
                    <button className="btn" onClick={() => Notification.requestPermission().then(() => setAlerts([...alerts]))}>
                        Allow desktop alerts
                    </button>
                )}
            </div>
        </div>
    )
}