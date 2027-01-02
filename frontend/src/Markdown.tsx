import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export default function Markdown({ text }: { text: string }) {
    return (
        <div className="markdown wrap-break-word">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                disallowedElements={['img']}
                components={{
                    a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
                    table: ({ children }) => <div className="overflow-x-auto"><table>{children}</table></div>,
                }}
            >
                {text}
            </ReactMarkdown>
        </div>
    )
}