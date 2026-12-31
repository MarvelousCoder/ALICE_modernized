const heights = ['h-3', 'h-6', 'h-9', 'h-5', 'h-7', 'h-3']

/** ALICE's voice bars. They move only while she is busy. */
export default function VoiceMark({ active = false }: { active?: boolean }) {
    return (
        <div className="flex h-9 items-center gap-1" aria-hidden="true">
            {heights.map((height, i) => (
                <span
                    key={i}
                    className={`w-1.5 rounded-full bg-amber ${height} ${active ? 'motion-safe:animate-voice' : ''}`}
                    style={{ animationDelay: `${i * 0.12}s` }}
                />
            ))}
        </div>
    )
}