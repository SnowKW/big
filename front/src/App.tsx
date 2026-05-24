import { useEffect, useState } from 'react'
import './App.css'

// ── 新增：backend/{module}/ 文件 ─────────────────────────────
type FileItem = {
  name: string
  ext: string
  is_markdown: boolean
}

type Section = {
  key: string
  label: string
  subtitle: string
  description: string
  files: FileItem[]
}

type ArticleDetail = {
  moduleLabel: string
  title: string
  html: string
}

const MODULES: { key: string; label: string; subtitle: string; description: string }[] = [
  {
    key: 'big',
    label: 'BIG',
    subtitle: 'think big — 大处着眼',
    description:
      '从宏观视角审视投资机会，关注大趋势与大方向。在这个栏目中，我将分享对宏观经济、产业趋势和全球市场的观察与思考。投资的第一步，永远是看清大势。',
  },
  {
    key: 'more',
    label: 'MORE',
    subtitle: 'think more — 深思熟虑',
    description:
      '多读、多想、多研究，在深度中寻找确定性。本栏目记录我对具体公司的深度研究、估值分析和商业模式拆解。深度，是价值投资者最坚固的护城河。',
  },
  {
    key: 'different',
    label: 'DIFFERENT',
    subtitle: 'think different — 逆向思考',
    description:
      '与市场共识保持距离，从不同角度发现价值。这里我会记录那些与主流观点相悖的投资洞察，以及从逆向思维中获得的教训与收获。',
  },
  {
    key: 'long',
    label: 'LONG',
    subtitle: 'think long — 长期主义',
    description:
      '时间是优秀企业的朋友，复利来自耐心持有。本栏目聚焦长期投资理念、复利思维，以及那些我愿意持有十年以上的公司。',
  },
]

function App() {
  const [sections, setSections] = useState<Section[]>([])
  const [article, setArticle] = useState<ArticleDetail | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function load() {
      const results = await Promise.allSettled(
        MODULES.map(async ({ key, label, subtitle, description }) => {
          const filesRes = await fetch(`/api/files/${key}`)
          const files: FileItem[] = filesRes.ok
            ? ((await filesRes.json()) as { files: FileItem[] }).files
            : []
          return { key, label, subtitle, description, files }
        }),
      )

      const loaded: Section[] = []
      results.forEach((r) => {
        if (r.status === 'fulfilled') loaded.push(r.value)
      })
      setSections(loaded)
    }

    void load()
  }, [])

  async function openMarkdown(moduleKey: string, moduleLabel: string, filename: string) {
    setLoading(true)
    setArticle(null)
    try {
      const res = await fetch(`/api/files/${moduleKey}/view/${encodeURIComponent(filename)}`)
      if (!res.ok) return
      const data = (await res.json()) as { title: string; html: string }
      setArticle({ moduleLabel, title: data.title, html: data.html })
    } finally {
      setLoading(false)
    }
  }

  function openFile(moduleKey: string, filename: string) {
    window.open(
      `/api/files/${moduleKey}/raw/${encodeURIComponent(filename)}`,
      '_blank',
      'noopener,noreferrer',
    )
  }

  function closeArticle() {
    setArticle(null)
  }

  if (loading) {
    return (
      <div className="page">
        <div className="article-loading">加载中…</div>
      </div>
    )
  }

  if (article) {
    return (
      <div className="page">
        <header className="article-header">
          <button className="back-btn" onClick={closeArticle} aria-label="返回列表">
            ← {article.moduleLabel}
          </button>
        </header>
        <article className="article-body">
          <div
            className="article-content"
            dangerouslySetInnerHTML={{ __html: article.html }}
          />
        </article>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="hero">
        <h1 className="logo">BIG&amp;MORE</h1>
        <p className="slogan">think big think more, think different think long</p>
        <p className="author">Dwayne Kong</p>
        <nav className="social" aria-label="社交账号">
          <a
            href="https://www.xiaohongshu.com/user/profile/5e10c3780000000001000d5b"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ff2442"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
            小红书
          </a>
        </nav>
      </header>

      {sections.length > 0 && (
        <main aria-label="文章栏目">
          {sections.map((section) => (
            <section key={section.key} className="module" aria-label={section.label}>
              <h2 className="module-title">{section.label}</h2>
              <p className="module-subtitle">{section.subtitle}</p>
              <p className="module-description">{section.description}</p>

              {section.files.length > 0 && (
                <ul className="module-list file-list">
                  {section.files.map((file) => (
                    <li key={file.name}>
                      <article>
                        <h3>
                          <button
                            className="post-link"
                            onClick={() =>
                              file.is_markdown
                                ? openMarkdown(section.key, section.label, file.name)
                                : openFile(section.key, file.name)
                            }
                          >
                            <FileIcon ext={file.ext} />
                            {file.name}
                          </button>
                        </h3>
                      </article>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </main>
      )}
    </div>
  )
}

function FileIcon({ ext }: { ext: string }) {
  if (ext === '.pdf') {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        className="file-icon" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>
    )
  }
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="file-icon" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  )
}

export default App
