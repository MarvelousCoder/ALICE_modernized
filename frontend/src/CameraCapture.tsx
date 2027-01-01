// import { useEffect, useRef, useState } from 'react'

// const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// async function saveWithHelper(photo: Blob): Promise<string | null> {
//     const response = await fetch('http://127.0.0.1:8765/capture', {
//         method: 'POST',
//         headers: { 'Content-Type': 'image/jpeg' },
//         body: photo,
//         targetAddressSpace: 'loopback',
//     } as RequestInit).catch(() => null)
//     return response?.ok ? (await response.json()).saved : null
// }

// export default function CameraCapture() {
//     const videoRef = useRef<HTMLVideoElement>(null)
//     const [attempt, setAttempt] = useState(0)
//     const [status, setStatus] = useState('Starting camera…')
//     const [photo, setPhoto] = useState('')
//     const [failed, setFailed] = useState(false)

//     useEffect(() => {
//         let cancelled = false
//         let stream: MediaStream | undefined
//         const stop = () => stream?.getTracks().forEach((track) => track.stop())

//         async function run() {
//             stream = await navigator.mediaDevices.getUserMedia({ video: true })
//             const video = videoRef.current
//             if (cancelled || !video) return stop()
//             video.srcObject = stream
//             await video.play()

//             for (const count of [3, 2, 1]) {
//                 if (cancelled) return
//                 setStatus(`${count}…`)
//                 await wait(1000)
//             }
//             if (cancelled) return

//             const canvas = document.createElement('canvas')
//             canvas.width = video.videoWidth
//             canvas.height = video.videoHeight
//             canvas.getContext('2d')?.drawImage(video, 0, 0)
//             stop()

//             const url = canvas.toDataURL('image/jpeg', 0.92)
//             const blob = await (await fetch(url)).blob()
//             setPhoto(url)
//             setStatus('Saving…')

//             const path = await saveWithHelper(blob)
//             if (path) return setStatus(`Saved to ${path}`)
//             const link = document.createElement('a')
//             link.href = url
//             link.download = `alice-${Date.now()}.jpg`
//             link.click()
//             setStatus('Sent to your Downloads folder.')
//         }

//         run().catch(() => {
//             stop()
//             if (cancelled) return
//             setFailed(true)
//             setStatus('I could not use the camera. Allow camera access and close other apps using it.')
//         })

//         return () => {
//             cancelled = true
//             stop()
//         }
//     }, [attempt])

//     function retake() {
//         setPhoto('')
//         setFailed(false)
//         setStatus('Starting camera…')
//         setAttempt(attempt + 1)
//     }

//     return (
//         <div className="mt-2 flex max-w-sm flex-col items-start gap-2 text-sm">
//             {photo ? (
//                 <img src={photo} alt="Your captured photo" className="w-full rounded-lg" />
//             ) : (
//                 <video ref={videoRef} muted playsInline className="w-full rounded-lg" />
//             )}
//             <span role="status" className="text-muted">{status}</span>
//             {(photo || failed) && <button className="btn" onClick={retake}>Take another</button>}
//         </div>
//     )
// }

import { useEffect, useRef, useState } from 'react'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function saveWithHelper(photo: Blob): Promise<string | null> {
    const response = await fetch('http://127.0.0.1:8765/capture', {
        method: 'POST',
        headers: { 'Content-Type': 'image/jpeg' },
        body: photo,
        targetAddressSpace: 'loopback',
    } as RequestInit).catch(() => null)
    return response?.ok ? (await response.json()).saved : null
}

export default function CameraCapture() {
    const videoRef = useRef<HTMLVideoElement>(null)
    const [attempt, setAttempt] = useState(0)
    const [status, setStatus] = useState('Starting camera…')
    const [done, setDone] = useState(false)

    useEffect(() => {
        let cancelled = false
        let stream: MediaStream | undefined
        const stop = () => stream?.getTracks().forEach((track) => track.stop())

        async function run() {
            stream = await navigator.mediaDevices.getUserMedia({ video: true })
            const video = videoRef.current
            if (cancelled || !video) return stop()
            video.srcObject = stream
            await video.play()

            for (const count of [3, 2, 1]) {
                if (cancelled) return
                setStatus(`${count}…`)
                await wait(1000)
            }
            if (cancelled) return

            const canvas = document.createElement('canvas')
            canvas.width = video.videoWidth
            canvas.height = video.videoHeight
            canvas.getContext('2d')?.drawImage(video, 0, 0)
            stop()

            const url = canvas.toDataURL('image/jpeg', 0.92)
            const blob = await (await fetch(url)).blob()
            setDone(true)
            setStatus('Saving…')

            const path = await saveWithHelper(blob)
            if (path) return setStatus(`Photo captured and saved to ${path}`)
            const link = document.createElement('a')
            link.href = url
            link.download = `alice-${Date.now()}.jpg`
            link.click()
            setStatus('Photo captured and saved to your Downloads folder.')
        }

        run().catch(() => {
            stop()
            if (cancelled) return
            setDone(true)
            setStatus('I could not use the camera. Allow camera access and close other apps using it.')
        })

        return () => {
            cancelled = true
            stop()
        }
    }, [attempt])

    function retake() {
        setDone(false)
        setStatus('Starting camera…')
        setAttempt(attempt + 1)
    }

    return (
        <div className="mt-2 flex max-w-sm flex-col items-start gap-2 text-sm">
            <video ref={videoRef} muted playsInline className={done ? 'hidden' : 'w-full rounded-lg'} />
            <span role="status" className="wrap-anywhere text-muted">{status}</span>
            {done && <button className="btn" onClick={retake}>Take another</button>}
        </div>
    )
}