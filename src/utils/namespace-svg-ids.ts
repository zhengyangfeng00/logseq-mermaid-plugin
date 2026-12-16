// Attributes that hold a space-separated list of ids.
const ID_LIST_ATTRS = ['aria-labelledby', 'aria-describedby']

/**
 * Prefixes every id in a Mermaid SVG and rewrites the references to them.
 * Mermaid uses fixed ids such as `arrowhead`, which would otherwise resolve
 * to another diagram's element when several SVGs share one document.
 */
export const namespaceSvgIds = (svg: Element, prefix: string) => {
  const elements = [svg, ...Array.from(svg.querySelectorAll('*'))]
  const ids = new Map<string, string>()
  for (const el of elements) if (el.id) ids.set(el.id, `${prefix}-${el.id}`)
  if (ids.size === 0) return

  const rename = (id: string) => ids.get(id) ?? id
  const renameRefs = (text: string) =>
    text.replace(/url\(\s*(['"]?)#([^'")\s]+)\1\s*\)/g, (_, quote, id) => {
      return `url(${quote}#${rename(id)}${quote})`
    })

  for (const el of elements) {
    for (const attr of Array.from(el.attributes)) {
      let value = attr.value
      if (attr.name === 'id') value = rename(value)
      else if (attr.localName === 'href' && value.startsWith('#'))
        value = `#${rename(value.slice(1))}`
      else if (ID_LIST_ATTRS.includes(attr.name))
        value = value.split(/\s+/).map(rename).join(' ')
      else if (value.includes('url(')) value = renameRefs(value)
      if (value !== attr.value) attr.value = value
    }
    // `#id` selectors and `url(#id)` in the embedded stylesheet.
    if (el.localName === 'style' && el.textContent)
      el.textContent = el.textContent.replace(/#([\w-]+)/g, (match, id) =>
        ids.has(id) ? `#${rename(id)}` : match,
      )
  }
}
