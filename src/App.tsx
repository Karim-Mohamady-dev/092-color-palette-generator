import { useEffect, useState } from 'react'
import { CheckCircle } from '@phosphor-icons/react'
import { dicts, getList, getText, loadLang, saveLang, type Lang } from './i18n'
import { CookieBar, Faq, FinalCta, Header, LegalDialog, LeadForm, Pricing, SiteFooter, useLead } from './Shared'

type Swatch = { hex: string; role: string }
type Saved = { name: string; use: string; photo: string }
type Item = { title: string; text: string }
type Stat = { value: string; label: string }
type Quote = { quote: string; name: string; role: string; avatar: string }

const KEY = '092-lang'
const COOKIE = '092-cookie'

export default function App() {
  const [lang, setLang] = useState<Lang>(() => loadLang(KEY))
  const dict = dicts[lang]
  const t = (k: string) => getText(dict, k)
  const list = <T,>(k: string) => getList<T>(dict, k)
  const lead = useLead(t)
  const [legal, setLegal] = useState<'' | 'privacy' | 'terms'>('')
  const [cookieOpen, setCookieOpen] = useState(() => { try { return !localStorage.getItem(COOKIE) } catch { return true } })
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    saveLang(KEY, lang)
  }, [lang])
  function closeCookie(c: string) { try { localStorage.setItem(COOKIE, c) } catch { /* ignore */ } setCookieOpen(false) }

  const swatches = list<Swatch>('gen.swatches')
  const saved = list<Saved>('wall.items')
  const stats = list<Stat>('stats.items')
  const problems = list<Item>('problem.items')
  const features = list<Item>('features.items')
  const steps = list<Item>('steps.items')
  const quotes = list<Quote>('social.items')
  const nav = [
    { href: '#generator', label: t('nav.product') },
    { href: '#features', label: t('nav.features') },
    { href: '#how', label: t('nav.how') },
    { href: '#pricing', label: t('nav.pricing') },
    { href: '#faq', label: t('nav.faq') },
  ]

  return (
    <div id="top" className="min-h-screen bg-paper text-ink">
      <Header t={t} list={list} lang={lang} setLang={setLang} brand="Swatch" nav={nav} />
      <main>
        <section className="border-b border-line">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:py-24">
            <div>
              <p className="mono text-muted">{t('hero.eyebrow')}</p>
              <h1 className="mt-4 text-4xl leading-[1.03] sm:text-5xl lg:text-6xl">{t('hero.title')}</h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{t('hero.subtitle')}</p>
              <div className="mt-7"><LeadForm t={t} list={list} email={lead.email} setEmail={lead.setEmail} error={lead.error} sent={lead.sent} submit={lead.submit} id="email-hero" label={t('form.button')} /></div>
              <p className="mono mt-3 text-muted">{t('hero.proof')}</p>
              <p className="mt-6 text-sm text-muted">{t('hero.trust')} · {t('hero.caption')}</p>
            </div>

            <div id="generator" className="rounded-[var(--radius)] border border-line bg-panel p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="mono text-muted">{t('gen.label')}</p>
                  <p className="mt-1 text-lg font-semibold">{t('gen.name')}</p>
                </div>
                <span className="mono flex items-center gap-1 rounded-full border border-line px-2 py-1 text-ink"><CheckCircle size={12} weight="fill" className="text-[#2f6f5e]" />{t('gen.contrast')}</span>
              </div>
              <div className="mt-3 flex overflow-hidden rounded-[var(--radius)] border border-line">
                {swatches.map((s) => (
                  <div key={s.hex} className="flex-1" style={{ backgroundColor: s.hex }}>
                    <div className="flex h-32 flex-col justify-end p-2" style={{ color: s.hex === '#FBF7F2' ? '#111111' : '#ffffff' }}>
                      <span className="mono text-[9px] opacity-90">{s.role}</span>
                      <span className="mono text-[10px]">{s.hex}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="mono text-muted">{t('gen.seed')} · {t('gen.ratio')}</p>
                <div className="flex gap-2">
                  <button className="rounded-[var(--radius)] border border-line px-3 py-1.5 text-xs font-medium">{t('gen.cta')}</button>
                  <button className="rounded-[var(--radius)] bg-accent px-3 py-1.5 text-xs font-semibold text-onaccent">{t('gen.copy')}</button>
                </div>
              </div>
              <img src="/photos/hero-swatches.jpg" alt={t('hero.photoAlt')} className="mt-3 h-32 w-full rounded-[var(--radius)] object-cover" loading="lazy" />
              <p className="mono mt-2 text-muted">{t('misc.demo')}</p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <p className="mono text-muted">{t('wall.eyebrow')}</p>
          <h2 className="mt-3 max-w-xl text-3xl sm:text-4xl">{t('wall.title')}</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map((s) => (
              <article key={s.name} className="overflow-hidden rounded-[var(--radius)] border border-line bg-panel">
                <img src={`/photos/${s.photo}`} alt={s.name} className="h-40 w-full object-cover" loading="lazy" />
                <div className="flex items-center justify-between px-4 py-3">
                  <p className="text-sm font-semibold">{s.name}</p>
                  <p className="mono text-muted">{s.use}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-line bg-panel py-10">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-5 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-semibold sm:text-3xl">{s.value}</p>
                <p className="mt-1 text-xs leading-snug text-muted">{s.label}</p>
              </div>
            ))}
          </div>
          <p className="mono mx-auto max-w-6xl px-5 pt-4 text-muted">{t('stats.note')}</p>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
            <div>
              <p className="mono text-muted">{t('problem.eyebrow')}</p>
              <h2 className="mt-3 text-3xl sm:text-4xl">{t('problem.title')}</h2>
              <p className="mt-3 leading-relaxed text-muted">{t('problem.text')}</p>
            </div>
            <div className="divide-y divide-line border-y border-line">
              {problems.map((p) => (
                <div key={p.title} className="py-4">
                  <h3 className="text-base font-semibold">{p.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{p.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="border-y border-line bg-panel py-16">
          <div className="mx-auto max-w-6xl px-5">
            <p className="mono text-muted">{t('features.eyebrow')}</p>
            <h2 className="mt-3 max-w-xl text-3xl sm:text-4xl">{t('features.title')}</h2>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f) => (
                <article key={f.title} className="rounded-[var(--radius)] border border-line bg-paper p-5">
                  <h3 className="text-base font-semibold">{f.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{f.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="mx-auto max-w-6xl px-5 py-16">
          <p className="mono text-muted">{t('steps.eyebrow')}</p>
          <h2 className="mt-3 max-w-xl text-3xl sm:text-4xl">{t('steps.title')}</h2>
          <ol className="mt-9 grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-[var(--radius)] border border-line bg-panel p-5">
                <span className="mono text-muted">0{i + 1}</span>
                <h3 className="mt-2 text-base font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-y border-line bg-panel py-16">
          <div className="mx-auto max-w-6xl px-5">
            <p className="mono text-muted">{t('social.eyebrow')}</p>
            <h2 className="mt-3 max-w-xl text-3xl sm:text-4xl">{t('social.title')}</h2>
            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {quotes.map((q) => (
                <figure key={q.name} className="rounded-[var(--radius)] border border-line bg-paper p-5">
                  <blockquote className="text-sm leading-relaxed">“{q.quote}”</blockquote>
                  <figcaption className="mt-4 flex items-center gap-3">
                    <img src={`/photos/${q.avatar}`} alt="" className="size-9 rounded-full object-cover" loading="lazy" />
                    <div>
                      <p className="text-sm font-semibold">{q.name}</p>
                      <p className="mono text-muted">{q.role}</p>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
        <Pricing t={t} list={list} />
        <Faq t={t} list={list} />
        <FinalCta t={t} list={list} lead={lead} photo="cta-swatch.jpg" />
      </main>
      <SiteFooter t={t} list={list} brand="Swatch" onLegal={setLegal} />
      <LegalDialog t={t} list={list} legal={legal} onClose={() => setLegal('')} />
      {cookieOpen && <CookieBar t={t} list={list} onClose={closeCookie} />}
    </div>
  )
}
