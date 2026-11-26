import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Download, FloppyDisk, Lock, LockOpen, Shuffle, Trash, X } from '@phosphor-icons/react'
import { LangProvider, LangSwitcher, useI18n } from './i18n'

type Harmony = 'analogous' | 'complementary' | 'triadic' | 'monochrome'
type Format = 'hex' | 'rgb' | 'hsl'

export function hslToHex(h: number, s: number, l: number): string {
  const hh = ((h % 360) + 360) % 360 / 360
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const f = (t: number) => {
    let c = t; if (c < 0) c += 1; if (c > 1) c -= 1
    if (c < 1 / 6) return p + (q - p) * 6 * c
    if (c < 1 / 2) return q
    if (c < 2 / 3) return p + (q - p) * (2 / 3 - c) * 6
    return p
  }
  return `#${[f(hh + 1 / 3), f(hh), f(hh - 1 / 3)].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`
}
export function hexToHsl(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, Math.round(l * 100)]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  return [Math.round(h * 60), Math.round(s * 100), Math.round(l * 100)]
}
export function hexToRgb(hex: string): [number, number, number] {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]
}
export function formatColor(hex: string, fmt: Format): string {
  if (fmt === 'hex') return hex.toUpperCase()
  const [r, g, b] = hexToRgb(hex)
  if (fmt === 'rgb') return `rgb(${r}, ${g}, ${b})`
  const [h, s, l] = hexToHsl(hex)
  return `hsl(${h}, ${s}%, ${l}%)`
}
function generatePalette(harmony: Harmony, current: string[], locked: boolean[]): string[] {
  const base = Math.floor(Math.random() * 360)
  const rand = (min: number, max: number) => min + Math.random() * (max - min)
  let hues: number[]
  if (harmony === 'analogous') hues = [base, base + 25, base + 50, base + 75, base + 100]
  else if (harmony === 'complementary') hues = [base, base + 180, base + 30, base + 210, base + 150]
  else if (harmony === 'triadic') hues = [base, base + 120, base + 240, base + 60, base + 180]
  else hues = [base, base, base, base, base]
  return hues.map((h, i) => {
    if (locked[i] && current[i]) return current[i]
    if (harmony === 'monochrome') return hslToHex(h, rand(0.35, 0.75), 0.18 + i * 0.16)
    return hslToHex(h, rand(0.45, 0.8), rand(0.3, 0.65))
  })
}

interface SavedPalette { id: string; name: string; colors: string[]; at: string }
const LS = 'huelab-palettes-v1'

function Tagline() {
  const { t } = useI18n()
  const ref = useRef<HTMLParagraphElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ob = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); ob.disconnect() } }, { threshold: 0.3 })
    ob.observe(el)
    return () => ob.disconnect()
  }, [])
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 text-center">
      <p ref={ref} className="heading-3" aria-label={t('tagline')}>
        {t('tagline').split(' ').map((w, i) => (
          <span key={i} className="motion-base inline-block me-2" style={{ opacity: visible ? 1 : 0.3, transitionDelay: `${Math.min(i * 60, 600)}ms` }}>{w}</span>
        ))}
      </p>
    </section>
  )
}

function AppInner() {
  const { t } = useI18n()
  const [harmony, setHarmony] = useState<Harmony>('analogous')
  const [colors, setColors] = useState<string[]>(() => generatePalette('analogous', [], [false, false, false, false, false]))
  const [locked, setLocked] = useState<boolean[]>([false, false, false, false, false])
  const [fmt, setFmt] = useState<Format>('hex')
  const [name, setName] = useState('')
  const [saved, setSaved] = useState<SavedPalette[]>(() => {
    try { return JSON.parse(localStorage.getItem(LS) || '[]') as SavedPalette[] } catch { return [] }
  })
  const [copied, setCopied] = useState('')
  const [savedMsg, setSavedMsg] = useState(false)
  const [editing, setEditing] = useState<number | null>(null)
  const [editVal, setEditVal] = useState('')
  useEffect(() => { try { localStorage.setItem(LS, JSON.stringify(saved)) } catch { /* ignore */ } }, [saved])

  const copyText = async (key: string, text: string) => {
    try { await navigator.clipboard.writeText(text) } catch {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select()
      try { document.execCommand('copy') } catch { /* ignore */ }
      ta.remove()
    }
    setCopied(key); setTimeout(() => setCopied(''), 2000)
  }
  const generate = () => setColors((c) => generatePalette(harmony, c, locked))
  const applyEdit = (i: number) => {
    const v = editVal.trim()
    if (/^#[0-9a-fA-F]{6}$/.test(v)) setColors((c) => c.map((x, j) => (j === i ? v.toLowerCase() : x)))
    setEditing(null)
  }
  const savePalette = () => {
    const p: SavedPalette = { id: `p-${Date.now()}`, name: name.trim() || `${t('generator.placeholder')} ${saved.length + 1}`, colors, at: new Date().toISOString().slice(0, 10) }
    setSaved((s) => [p, ...s]); setName(''); setSavedMsg(true); setTimeout(() => setSavedMsg(false), 2500)
  }
  const exportText = useMemo(() => ({
    css: `:root {\n${colors.map((c, i) => `  --color-${i + 1}: ${c};`).join('\n')}\n}`,
    json: JSON.stringify({ name: name.trim() || 'palette', colors }, null, 2),
    tail: `// tailwind.config\ncolors: {\n${colors.map((c, i) => `  brand${i + 1}: '${c}',`).join('\n')}\n}`,
  }), [colors, name])

  return (
    <div className="min-h-screen bg-white text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4">Skip to content</a>
      <header className="sticky top-4 z-40 mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-white/90 px-4 py-2 shadow-sm backdrop-blur">
        <a href="#" className="title-1 font-semibold text-accent">{t('app.name')}</a>
        <nav className="hidden items-center gap-4 md:flex" aria-label="Main">
          <a href="#generator" className="title-4">{t('generator.generate')}</a>
          <a href="#saved" className="title-4">{t('nav.saved')}</a>
          <a href="#faq" className="title-4">{t('nav.faq')}</a>
        </nav>
        <LangSwitcher />
      </header>

      <main id="main">
        <section className="mx-auto max-w-3xl px-4 pt-16 pb-8 text-center sm:pt-24">
          <p className="caption-4 inline-block rounded-full bg-accent-soft px-3 py-1 text-accent">{t('hero.proof')}</p>
          <h1 className="heading-1 hero-gradient-light mx-auto mt-6 max-w-[680px]">{t('hero.title')}</h1>
          <p className="body-3 mx-auto mt-6 max-w-[680px] text-neutral-600">{t('hero.subtitle')}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a href="#generator" className="button-md motion-hover rounded-xl bg-accent px-3 py-2 text-white active:scale-[0.98]">{t('hero.cta')}</a>
            <a href="#how" className="button-md motion-hover rounded-xl border border-line px-3 py-2 active:scale-[0.98]">{t('hero.ctaSecondary')}</a>
          </div>
        </section>

        <Tagline />

        <section id="generator" className="mx-auto max-w-6xl px-4 pb-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label={t('generator.harmony')}>
              {(['analogous', 'complementary', 'triadic', 'monochrome'] as Harmony[]).map((h) => (
                <button key={h} type="button" onClick={() => setHarmony(h)} aria-pressed={harmony === h}
                  className={`button-sm motion-hover rounded-full border px-3 py-2 ${harmony === h ? 'border-accent bg-accent text-white' : 'border-line'}`}>
                  {t(`generator.${h}`)}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Format">
              {(['hex', 'rgb', 'hsl'] as Format[]).map((f) => (
                <button key={f} type="button" onClick={() => setFmt(f)} aria-pressed={fmt === f}
                  className={`button-sm motion-hover rounded-full border px-3 py-2 uppercase ${fmt === f ? 'border-accent bg-accent-soft text-accent' : 'border-line'}`}>{f}</button>
              ))}
              <button type="button" onClick={generate} className="button-sm motion-hover flex items-center gap-1 rounded-full bg-ink px-4 py-2 text-white active:scale-[0.98]"><Shuffle size={16} /> {t('generator.generate')}</button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {colors.map((c, i) => (
              <article key={`${i}-${c}`} className="overflow-hidden rounded-2xl border border-line">
                <button type="button" onClick={() => copyText(`sw-${i}`, formatColor(c, fmt))} className="relative block h-32 w-full sm:h-40" style={{ backgroundColor: c }} aria-label={`${formatColor(c, fmt)} — ${t('common.copy')}`}>
                  {copied === `sw-${i}` && <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-sm font-semibold text-white"><Check size={20} className="me-1" /> {t('common.copied')}</span>}
                </button>
                <div className="flex flex-col gap-2 p-3">
                  <button type="button" onClick={() => { setEditing(i); setEditVal(c) }} className="body-5 text-start font-mono" dir="ltr">{formatColor(c, fmt)}</button>
                  {editing === i && (
                    <span className="flex gap-2">
                      <input value={editVal} onChange={(e) => setEditVal(e.target.value)} dir="ltr" aria-label={t('generator.editHex')}
                        className="body-6 w-full rounded-lg border border-line px-2 py-1 font-mono" />
                      <button type="button" onClick={() => applyEdit(i)} className="button-sm rounded-lg bg-ink px-2 py-1 text-white"><Check size={16} /></button>
                      <button type="button" onClick={() => setEditing(null)} aria-label={t('common.close')} className="rounded-lg border border-line px-2"><X size={16} /></button>
                    </span>
                  )}
                  <span className="flex gap-2">
                    <input type="color" value={c} onChange={(e) => setColors((prev) => prev.map((x, j) => (j === i ? e.target.value : x)))} aria-label={t('generator.editHex')} className="h-8 w-10 cursor-pointer rounded-lg border border-line bg-white p-0.5" />
                    <button type="button" onClick={() => setLocked((l) => l.map((x, j) => (j === i ? !x : x)))} aria-pressed={locked[i]} aria-label={locked[i] ? t('generator.unlock') : t('generator.lock')}
                      className={`flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium ${locked[i] ? 'border-accent bg-accent-soft text-accent' : 'border-line'}`}>
                      {locked[i] ? <Lock size={14} /> : <LockOpen size={14} />} {locked[i] ? t('generator.locked') : t('generator.lock')}
                    </button>
                  </span>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-line p-4">
              <h2 className="title-2">{t('generator.savePalette')}</h2>
              <div className="mt-4 flex gap-2">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('generator.placeholder')} aria-label={t('generator.name')} className="body-3 flex-1 rounded-xl border border-line px-4 py-2" />
                <button type="button" onClick={savePalette} className="button-sm motion-hover flex items-center gap-1 rounded-xl bg-accent px-3 py-2 text-white active:scale-[0.98]"><FloppyDisk size={16} /> {t('common.save')}</button>
              </div>
              {savedMsg && <p role="status" className="caption-2 mt-2 text-green-600">{t('generator.saved')}</p>}
            </div>
            <div className="rounded-2xl border border-line p-4">
              <h2 className="title-2 flex items-center gap-2"><Download size={20} /> {t('export.title')}</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => copyText('exp-css', exportText.css)} className="button-sm motion-hover rounded-xl border border-line px-3 py-2">{copied === 'exp-css' ? t('common.copied') : t('export.css')}</button>
                <button type="button" onClick={() => copyText('exp-json', exportText.json)} className="button-sm motion-hover rounded-xl border border-line px-3 py-2">{copied === 'exp-json' ? t('common.copied') : t('export.json')}</button>
                <button type="button" onClick={() => copyText('exp-tail', exportText.tail)} className="button-sm motion-hover rounded-xl border border-line px-3 py-2">{copied === 'exp-tail' ? t('common.copied') : t('export.tail')}</button>
              </div>
            </div>
          </div>
        </section>

        <section id="saved" className="mx-auto max-w-6xl px-4 pb-16">
          <h2 className="heading-3">{t('saved.title')}</h2>
          {saved.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-line bg-surface p-8 text-center">
              <p className="title-1">{t('saved.empty')}</p>
              <p className="body-3 mt-2 text-neutral-600">{t('saved.emptyHint')}</p>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {saved.map((p) => (
                <article key={p.id} className="rounded-2xl border border-line bg-white p-4">
                  <div className="flex h-16 overflow-hidden rounded-xl">
                    {p.colors.map((c) => <span key={c} className="flex-1" style={{ backgroundColor: c }} />)}
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="title-3 truncate">{p.name}</h3>
                      <p className="caption-5 text-neutral-500">{p.at}</p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => { setColors(p.colors); setLocked([false, false, false, false, false]) }} className="button-sm motion-hover rounded-xl bg-ink px-3 py-2 text-white">{t('saved.load')}</button>
                      <button type="button" onClick={() => setSaved((s) => s.filter((x) => x.id !== p.id))} aria-label={t('common.delete')} className="rounded-xl border border-line p-2"><Trash size={16} /></button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="how" className="bg-surface py-16">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="heading-3 text-center">{t('how.title')}</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {(['s1', 's2', 's3'] as const).map((s, i) => (
                <article key={s} className="rounded-2xl border border-line bg-white p-6">
                  <p className="heading-5 text-accent">{i + 1}</p>
                  <h3 className="title-1 mt-4">{t(`how.${s}t`)}</h3>
                  <p className="body-3 mt-2 text-neutral-600">{t(`how.${s}d`)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-3xl px-4 pb-16 pt-16">
          <h2 className="heading-3 text-center">{t('faq.title')}</h2>
          <div className="mt-8 flex flex-col gap-4">
            {(['q1', 'q2', 'q3'] as const).map((q, i) => (
              <details key={q} className="rounded-2xl border border-line p-4">
                <summary className="title-3 cursor-pointer">{t(`faq.${q}`)}</summary>
                <p className="body-3 mt-2 text-neutral-600">{t(`faq.a${i + 1}`)}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center sm:flex-row sm:justify-between">
          <p className="caption-2 text-neutral-500">{t('footer.note')}</p>
          <div className="flex gap-4">
            <a href="#" className="caption-2">{t('footer.privacy')}</a>
            <a href="#" className="caption-2">{t('footer.terms')}</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return <LangProvider storageKey="huelab-lang"><AppInner /></LangProvider>
}
