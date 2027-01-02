import { useEffect, useRef, useState } from 'react'

type Recognition = {
    lang: string
    onresult: (event: { results: { transcript: string }[][] }) => void
    onerror: (event: { error: string }) => void
    onend: () => void
    start: () => void
    abort: () => void
}

const speechWindow = window as unknown as {
    SpeechRecognition?: new () => Recognition
    webkitSpeechRecognition?: new () => Recognition
}
const Engine = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition

const problems: Record<string, string> = {
    'not-allowed': 'Microphone is blocked. Allow it from the address bar, or type instead.',
    'audio-capture': 'No microphone found. You can type instead.',
    'no-speech': 'I did not hear anything. Try again.',
    network: 'Voice recognition needs internet. You can type instead.',
}

// Browsers do not report a voice's gender, so match known female voices by name, best first
const femaleVoices = ['neerja', 'heera', 'google uk english female', 'aria', 'jenny', 'zira', 'samantha', 'female']

// Chrome loads its voice list late, so ask for it early
window.speechSynthesis?.getVoices()

export function femaleUtterance(text: string) {
    const utterance = new SpeechSynthesisUtterance(text)
    const voices = window.speechSynthesis.getVoices()
    const voice = femaleVoices
        .map((name) => voices.find((v) => v.lang.startsWith('en') && v.name.toLowerCase().includes(name)))
        .find(Boolean)
    if (voice) {
        utterance.voice = voice
        utterance.lang = voice.lang
    }
    return utterance
}

export function useVoice() {
    const [listening, setListening] = useState(false)
    const [speaking, setSpeaking] = useState(false)
    const [voiceError, setVoiceError] = useState('')
    const recognition = useRef<Recognition | null>(null)
    const latest = useRef<SpeechSynthesisUtterance | null>(null)

    useEffect(
        () => () => {
            recognition.current?.abort()
            window.speechSynthesis?.cancel()
        },
        [],
    )

    function stopSpeaking() {
        window.speechSynthesis?.cancel()
        latest.current = null
        setSpeaking(false)
    }

    function speak(text: string) {
        if (!window.speechSynthesis) return
        stopSpeaking()
        // Do not read formatting symbols or whole code blocks aloud
        const plain = text
            .replace(/```[\s\S]*?```/g, ' The code is shown on screen. ')
            .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
            .replace(/^\s*(#{1,6}|>|[-*+])\s+|\*\*|__|`/gm, '')
            .replace(/^[|\s:-]+$/gm, '')
            .replace(/\|/g, ' ')
        // One sentence at a time: some browsers cut off long utterances
        for (const sentence of plain.match(/[^.!?\n]+[.!?]*/g) ?? []) {
            const utterance = femaleUtterance(sentence)
            const done = () => {
                if (latest.current === utterance) setSpeaking(false)
            }
            utterance.onend = done
            utterance.onerror = done
            latest.current = utterance
            window.speechSynthesis.speak(utterance)
        }
        setSpeaking(latest.current !== null)
    }

    function listen(onText: (text: string) => void) {
        if (!Engine) return
        stopSpeaking()
        setVoiceError('')
        const session = new Engine()
        session.lang = 'en-IN'
        session.onresult = (event) => onText(event.results[0][0].transcript)
        session.onerror = (event) => {
            if (event.error !== 'aborted') setVoiceError(problems[event.error] ?? 'Voice input failed. Try again.')
        }
        session.onend = () => setListening(false)
        recognition.current = session
        session.start()
        setListening(true)
    }

    const stopListening = () => recognition.current?.abort()

    return { supported: !!Engine, listening, speaking, voiceError, listen, stopListening, speak, stopSpeaking }
}