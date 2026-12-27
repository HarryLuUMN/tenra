(() => {
  'use strict'
  const el = id => document.getElementById(id)
  const root = document.documentElement
  let dark = matchMedia('(prefers-color-scheme: dark)').matches
  try {
    const saved = localStorage.getItem('tenra-theme')
    if (saved) dark = saved === 'dark'
  } catch {}
  const theme = () => {
    root.dataset.theme = dark ? 'dark' : 'light'
    el('theme').setAttribute('aria-label', dark ? 'Use light theme' : 'Use dark theme')
  }
  theme()
  el('theme').onclick = () => {
    dark = !dark
    theme()
    try { localStorage.setItem('tenra-theme', root.dataset.theme) } catch {}
    reset()
  }

  const links = [...document.querySelectorAll('nav a[href^="#"]')]
  const sections = links.map(link => el(link.hash.slice(1)))
  const menu = open => {
    el('menu').setAttribute('aria-expanded', String(open))
    el('nav').classList.toggle('open', open)
  }
  el('menu').onclick = () => menu(!el('nav').classList.contains('open'))
  el('nav').onclick = e => { if (e.target.closest('a')) menu(false) }
  document.addEventListener('click', e => {
    if (!e.target.closest('#menu,nav')) menu(false)
  })
  let active
  function highlight() {
    const bottom = scrollY + innerHeight >= root.scrollHeight - 2
    const i = bottom ? sections.length - 1 : Math.max(0,
      sections.reduce((n, s, j) => s.getBoundingClientRect().top < 120 ? j : n, 0))
    if (active === links[i]) return
    active?.removeAttribute('aria-current')
    active = links[i]
    active.setAttribute('aria-current', 'location')
    const nav = el('nav')
    if (active.offsetTop < nav.scrollTop || active.offsetTop + active.offsetHeight > nav.scrollTop + nav.clientHeight)
      nav.scrollTop = active.offsetTop - nav.clientHeight / 2
  }
  addEventListener('scroll', highlight, { passive: true })
  addEventListener('resize', highlight)
  const dialog = el('finder'), field = dialog.querySelector('input')
  const index = sections.map((s,i) => ({
    title: links[i].textContent, href: links[i].hash, body: s.textContent.replace(/\s+/g,' ').trim()
  }))
  function search() {
    const result = el('results')
    result.replaceChildren()
    const q = field.value.trim().toLowerCase()
    const matches = index.filter(p => (p.title + ' ' + p.body).toLowerCase().includes(q))
    matches.sort((a,b) => Number(b.title.toLowerCase().includes(q)) - Number(a.title.toLowerCase().includes(q)))
    if (!matches.length) result.textContent = 'No matches. Try “force”, “zoom” or “edges”.'
    for (const { title, href, body } of matches) {
      const a = document.createElement('a')
      a.href = href
      a.textContent = title
      const offset = Math.max(0, body.toLowerCase().indexOf(q) - 18)
      const preview = document.createElement('small')
      preview.textContent = (offset > 0 ? '…' : '') + body.slice(offset, offset+110)
      a.append(preview)
      a.onclick = () => dialog.close()
      result.append(a)
    }
  }
  field.oninput = search
  el('search').onclick = () => {
    menu(false)
    field.value = ''
    search()
    dialog.showModal()
    field.focus()
  }
  dialog.onclick = e => { if (e.target === dialog) dialog.close() }
  document.addEventListener('keydown', e => {
    if (dialog.open) {
      const results = [...el('results').children]
      if (e.key === 'Enter' && e.target === field) {
        e.preventDefault()
        results[0]?.click()
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const i = results.indexOf(e.target) + (e.key === 'ArrowDown' ? 1 : -1)
        ;(results[i] || field).focus()
      }
      return
    }
    if (e.key === 'Escape') menu(false)
    if (e.key === '/' || (e.key === 'k' && (e.ctrlKey || e.metaKey))) {
      e.preventDefault()
      el('search').click()
    }
  })

  for (const pre of document.querySelectorAll('pre')) {
    const code = pre.querySelector('code'), source = code.textContent
    const box = document.createElement('div'), cap = document.createElement('div')
    box.className = 'snippet'
    cap.className = 'cap'
    cap.textContent = pre.dataset.lang || 'JavaScript'
    const copy = document.createElement('button')
    copy.textContent = 'Copy'
    copy.setAttribute('aria-live','polite')
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(source)
        copy.textContent = 'Copied'
      } catch {
        const range = document.createRange(), selection = getSelection()
        range.selectNodeContents(code)
        selection.removeAllRanges()
        selection.addRange(range)
        copy.textContent = 'Selected'
      }
      setTimeout(() => { copy.textContent = 'Copy' }, 1800)
    }
    cap.append(copy)
    pre.before(box)
    box.append(cap, pre)
    pre.tabIndex = 0
    if (pre.dataset.lang === 'Terminal') continue
    const tokens = /(\/\/[^\n]*)|("[^"\n]*"|'[^'\n]*')|\b(\d+(?:\.\d+)?)\b|\b(import|from|export|function|const|let|new|await|return|try|finally|true|false|null)\b/g
    code.replaceChildren()
    let pos = 0
    for (const match of source.matchAll(tokens)) {
      const span = document.createElement('span')
      span.className = match[1] ? 'comment' : match[2] ? 'str' : match[3] ? 'num' : 'kw'
      span.textContent = match[0]
      code.append(source.slice(pos,match.index),span)
      pos = match.index + match[0].length
    }
    code.append(source.slice(pos))
  }
  highlight()

  // A repeatable, static initial layout. Only user interaction advances the physics.
  const sample = el('sample'), play = el('play')
  let view, monitor, running = false
  function state(playing) {
    cancelAnimationFrame(monitor)
    running = playing
    if (running) {
      const check = () => {
        if (view.motion.alpha <= 0.001) state(false)
        else monitor = requestAnimationFrame(check)
      }
      monitor = requestAnimationFrame(check)
    }
    play.textContent = playing ? 'Pause' : 'Run layout'
  }
  function reset() {
    if (sample.clientWidth <= 72 || sample.clientHeight <= 72) return
    view?.destroy()
    sample.replaceChildren()
    play.disabled = false
    el('reset').disabled = false
    state(false)
    const groups = [[-80,30],[-15,4],[72,42],[49,-38],[-55,-45],[107,-13]]
    const counts = [22,32,25,17,15,12]
    const palette = dark ? [0x9b9bff,0xaac8ff,0x4fd4b3,0x91a5ff,0xff9875,0x67c4f5] :
      [0x6551df,0x314fd8,0x008e88,0x6658e0,0xeb704f,0x1186b4]
    let seed = 901
    const rand = () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296)
    const xy = [], edges = [], colors = [], roots = []
    for (const [g,[cx,cy]] of groups.entries()) {
      const first = xy.length / 2
      roots.push(first)
      for (let i=0; i<counts[g]; i++) {
        const r = Math.sqrt(i) * 6.35
        const a = 2.4*i + rand()*.45
        xy.push(cx + r*Math.cos(a), cy + r*Math.sin(a))
        colors.push(palette[g])
        if (i) edges.push(first+i,first+Math.floor(rand()*i))
        if (i > 3 && rand() < .9) edges.push(first+i,first+Math.floor(rand()*i))
      }
    }
    for (const [a,b] of [[0,1],[0,4],[1,2],[1,3],[1,4],[2,5],[2,3],[3,5],[3,4]])
      edges.push(roots[a],roots[b],roots[a]+3,roots[b]+5)
    try {
      view = window.Tenra.render('sample',new Float32Array(xy),new Uint32Array(edges), {
        background:dark?'#151a2b':'#fcfcff',
        edgeColor:dark?'#515c7a':'#b9c2dc',
        colors:new Uint32Array(colors),
        size:1.4,
        simulation:{autostart:false,distance:22,strength:4}
      })
      el('count').textContent = colors.length+' nodes · '+edges.length/2+' edges'
      const grab = view.motion.grab
      view.motion.grab = event => {
        const grabbed = grab(event)
        if (grabbed) state(true)
        return grabbed
      }
    } catch (error) {
      console.error(error)
      sample.textContent = 'Unable to render this graph. ' + error.message
      play.disabled = true
      el('count').textContent = 'Try resetting'
    }
  }
  play.onclick = () => {
    if (running) view.motion.stop()
    else view.motion.restart()
    state(!running)
  }
  el('reset').onclick = reset
  reset()
  if (typeof ResizeObserver === 'function') {
    let width = sample.clientWidth, height = sample.clientHeight
    new ResizeObserver(() => {
      if (width !== sample.clientWidth || height !== sample.clientHeight) {
        width = sample.clientWidth
        height = sample.clientHeight
        reset()
      }
    }).observe(sample)
  }
})()
