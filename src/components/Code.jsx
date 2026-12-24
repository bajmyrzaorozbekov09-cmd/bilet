// Небольшая подсветка синтаксиса без библиотек: разбиваем текст на токены
// и оборачиваем их в <span>. HTML не вставляется — только React-элементы.
const TOKEN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('[^'\n]*'|"[^"\n]*"|`[^`]*`)|(<\/?[A-Za-z][\w-]*|<>|<\/>|(?<![=-])\/?>)|\b(const|let|var|function|return|async|await|import|from|export|default|if|else|switch|case|try|catch|new|typeof|null|undefined|true|false)\b|(\b\d+(?:\.\d+)?(?:px|em|fr|s|%)?\b|#[0-9a-fA-F]{3,6}\b)|([.#]?[a-zA-Z-]+(?=\s*\{)|[a-z-]+(?=\s*:\s*[^:=]))/g

const KINDS = ['comment', 'string', 'tag', 'keyword', 'number', 'prop']

function highlight(code) {
  const out = []
  let last = 0
  let m
  let key = 0
  TOKEN.lastIndex = 0
  while ((m = TOKEN.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index))
    const kind = KINDS[m.slice(1).findIndex((g) => g !== undefined)]
    out.push(
      <span key={key++} className={`tk-${kind}`}>
        {m[0]}
      </span>,
    )
    last = m.index + m[0].length
    if (m[0].length === 0) TOKEN.lastIndex++
  }
  if (last < code.length) out.push(code.slice(last))
  return out
}

export default function Code({ code, label }) {
  if (!code) return null
  return (
    <div className="code-block">
      <div className="code-head">
        <span className="code-dots" aria-hidden="true">
          <i /> <i /> <i />
        </span>
        <span>{label}</span>
      </div>
      <pre>
        <code>{highlight(code)}</code>
      </pre>
    </div>
  )
}
