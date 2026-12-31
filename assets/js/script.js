// Le clavier de l'accueil réagit au vrai clavier du visiteur.
// Les touches ambrées sont de vrais liens : sans JavaScript, tout reste utilisable au clic.
{
  const keys = new Map()
  const toggle = document.getElementById('raccourcis')

  // Français : AZERTY, anglais : QWERTY
  const useLayout = (layout) => {
    const hadFocus = document.activeElement?.closest('.board')
    const focusedKey = document.activeElement?.dataset.k
    keys.forEach((el) => el.classList.remove('on'))
    keys.clear()
    document.querySelectorAll(`[data-layout="${layout}"] [data-k]`).forEach((el) => keys.set(el.dataset.k, el))
    if (hadFocus) keys.get(focusedKey)?.focus({ preventScroll: true })
  }
  useLayout('azerty')

  const setPressed = (key, pressed) => keys.get(key.toLowerCase())?.classList.toggle('on', pressed)

  document.addEventListener('keydown', (event) => {
    setPressed(event.key, true)

    // On n'intercepte ni Ctrl+C, ni la saisie, ni les répétitions de touche
    const typing = event.target.closest('input, textarea, [contenteditable]')
    if (!toggle.checked || typing || event.ctrlKey || event.metaKey || event.altKey) return

    const key = event.key.toLowerCase()
    if (key === 'j' || key === 'k') {
      window.scrollBy({ top: key === 'j' ? 260 : -260, behavior: 'auto' })
      return
    }
    const link = keys.get(key)
    if (!event.repeat && link?.matches('a, button')) link.click()
  })

  document.addEventListener('keyup', (event) => setPressed(event.key, false))
  window.addEventListener('blur', () => keys.forEach((el) => el.classList.remove('on')))

  // À l'arrivée, le clavier tape « hugo » une seule fois
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    ;[...'hugo'].forEach((letter, i) => {
      setTimeout(() => setPressed(letter, true), 700 + i * 190)
      setTimeout(() => setPressed(letter, false), 830 + i * 190)
    })
  }

  // Langue : le français est dans le HTML, l'anglais dans les attributs data-en
  const english = {
    title: 'Hugo Le Signor, PHP and Symfony web developer',
    description: 'Portfolio of Hugo Le Signor, full-stack web developer in Dordogne, France. Symfony, PHP and JavaScript projects: GameVault, Darkest Fight Arena.',
  }
  const description = document.querySelector('meta[name="description"]')
  const french = { title: document.title, description: description.content }
  const texts = [...document.querySelectorAll('[data-en]')].map((el) => ({
    node: el.firstChild,
    fr: el.firstChild.data,
    en: el.dataset.en,
  }))
  const attributes = ['alt', 'aria-label'].flatMap((name) =>
    [...document.querySelectorAll(`[data-en-${name}]`)].map((el) => ({
      el,
      name,
      fr: el.getAttribute(name),
      en: el.getAttribute(`data-en-${name}`),
    }))
  )
  const copy = document.getElementById('copier')
  let lang = 'fr'

  const setLang = (next) => {
    lang = next
    document.documentElement.lang = lang
    useLayout(lang === 'en' ? 'qwerty' : 'azerty')
    const meta = lang === 'en' ? english : french
    document.title = meta.title
    description.content = meta.description
    texts.forEach((text) => (text.node.data = text[lang]))
    attributes.forEach((a) => a.el.setAttribute(a.name, a[lang]))
    document.querySelectorAll('[data-lang-toggle]').forEach((button) => {
      button.lang = lang === 'en' ? 'fr' : 'en'
      button.setAttribute('aria-label', lang === 'en' ? 'Passer en français' : 'Switch to English')
      ;(button.querySelector('small') ?? button).textContent = lang === 'en' ? 'Français' : 'English'
    })
  }

  document.querySelectorAll('[data-lang-toggle]').forEach((button) =>
    button.addEventListener('click', () => {
      setLang(lang === 'en' ? 'fr' : 'en')
      try { localStorage.setItem('lang', lang) } catch {}
    })
  )

  // Priorité : lien ?lang=en, puis choix précédent, puis français
  let wanted = new URLSearchParams(location.search).get('lang')
  try { wanted ??= localStorage.getItem('lang') } catch {}
  if (wanted === 'en') setLang('en')

  // Le nom n'apparaît dans la barre qu'une fois le grand titre passé
  const bar = document.querySelector('.bar')
  const titleObserver = new IntersectionObserver(
    ([entry]) => bar.classList.toggle('at-top', entry.isIntersecting),
    { rootMargin: '-60px 0px 0px' }
  )
  titleObserver.observe(document.querySelector('h1'))

  // Copie de l'adresse e-mail
  copy.addEventListener('click', async () => {
    const label = copy.firstChild
    try {
      await navigator.clipboard.writeText('hugo.lesignor@gmail.com')
      label.data = lang === 'en' ? 'Address copied' : 'Adresse copiée'
    } catch {
      label.data = lang === 'en' ? 'Copy failed, select the address' : 'Copie impossible, sélectionnez l’adresse'
    }
    setTimeout(() => (label.data = lang === 'en' ? copy.dataset.en : 'Copier l’adresse'), 2500)
  })
}
