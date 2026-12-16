import '@logseq/libs'

import { closePreview, openPreview } from './preview'
import { styles } from './styles'
import {
  downloadBlob,
  exportSvg,
  getMermaidString,
  type HostWindow,
  mermaidInitAndChangeTheme,
  namespaceSvgIds,
  rasterizeSvg,
  waitFor,
} from './utils'

const DEFAULT_SCALE = 3

interface ToolbarEvent {
  dataset: { id: string; uuid: string }
}

const icon = (paths: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`

const ICONS = {
  preview: icon(
    '<path d="M4 8V6a2 2 0 0 1 2-2h2M4 16v2a2 2 0 0 0 2 2h2M16 4h2a2 2 0 0 1 2 2v2M16 20h2a2 2 0 0 0 2-2v-2"/>',
  ),
  download: icon(
    '<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5 5-5M12 4v12"/>',
  ),
  image: icon(
    '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M15 8h.01M3 16l5-5c.93-.9 2.07-.9 3 0l5 5M14 14l1-1c.93-.9 2.07-.9 3 0l3 3"/>',
  ),
  code: icon('<path d="M7 8l-4 4 4 4M17 8l4 4-4 4M14 4l-4 16"/>'),
}

// The provided template is sanitized with DOMPurify, which strips
// `foreignObject`. So the slot only gets an empty container and the toolbar;
// the rendered SVG is inserted into the host DOM afterwards. The container
// carries the current PNG scale in `data-scale`.
const diagramTemplate = (id: string, uuid: string) => {
  const data = `data-id="${id}" data-uuid="${uuid}"`
  const button = (action: string, title: string, content: string) =>
    `<button ${data} data-on-click="${action}" title="${title}">${content}</button>`
  return `
<div class="mermaid-plugin">
  <div id="${id}" class="mermaid-plugin__diagram" ${data} data-on-dblclick="preview"></div>
  <div class="mermaid-plugin__toolbar">
    ${button('preview', 'Preview with zoom (or double-click)', ICONS.preview)}
    ${button('downloadSvg', 'Download SVG', `${ICONS.download}SVG`)}
    ${button('downloadPng', 'Download PNG at the macro scale', `${ICONS.download}PNG`)}
    ${button('copyPng', 'Copy PNG to clipboard', ICONS.image)}
    ${button('copySource', 'Copy Mermaid source to clipboard', ICONS.code)}
  </div>
</div>`
}

const parseScale = (arg?: string) => {
  const scale = Number.parseFloat(arg ?? '')
  return scale > 0 ? scale : DEFAULT_SCALE
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const main = async () => {
  const host = logseq.Experiments.ensureHostScope() as HostWindow
  await logseq.Experiments.loadScripts('../mermaid/mermaid.min.js')
  // The script may still be evaluating when loadScripts resolves.
  const mermaid = await waitFor(() => host.mermaid, 200)
  if (!mermaid) {
    logseq.UI.showMsg('logseq-mermaid-plugin: failed to load Mermaid', 'error')
    return
  }

  const userConfigs = await logseq.App.getUserConfigs()
  mermaidInitAndChangeTheme(host, userConfigs.preferredThemeMode)

  logseq.provideStyle(styles)
  logseq.beforeunload(async () => closePreview())

  const getContainer = (e: ToolbarEvent) =>
    host.document.getElementById(e.dataset.id)

  const getSvg = (e: ToolbarEvent) => {
    const svg = getContainer(e)?.querySelector<SVGSVGElement>(':scope > svg')
    if (!svg) logseq.UI.showMsg('The diagram has not been rendered.', 'warning')
    return svg
  }

  const fileName = (e: ToolbarEvent, ext: string) =>
    `mermaid-${e.dataset.uuid.slice(0, 8)}.${ext}`

  // Paint the page background so dark-theme exports stay readable.
  const exportBackground = () =>
    host
      .getComputedStyle(host.document.body)
      .getPropertyValue('--ls-primary-background-color')
      .trim() || 'white'

  const toPng = async (e: ToolbarEvent) => {
    const svg = getSvg(e)
    if (!svg) return
    try {
      return await rasterizeSvg(
        exportSvg(svg, exportBackground()),
        parseScale(getContainer(e)?.dataset.scale),
      )
    } catch (error) {
      logseq.UI.showMsg(
        `Unable to create a PNG of this diagram (${String(error)}). Download the SVG instead.`,
        'error',
      )
    }
  }

  const copy = async (write: () => Promise<void>, what: string) => {
    try {
      await write()
      logseq.UI.showMsg(`Copied ${what} to clipboard.`, 'success')
    } catch (error) {
      logseq.UI.showMsg(`Unable to copy ${what}: ${String(error)}`, 'error')
    }
  }

  logseq.provideModel({
    preview: (e: ToolbarEvent) => {
      const svg = getSvg(e)
      if (svg) openPreview(host.document, svg)
    },
    downloadSvg: (e: ToolbarEvent) => {
      const svg = getSvg(e)
      if (!svg) return
      const { xml } = exportSvg(svg, exportBackground())
      downloadBlob(
        new Blob([xml], { type: 'image/svg+xml' }),
        fileName(e, 'svg'),
      )
    },
    downloadPng: async (e: ToolbarEvent) => {
      const png = await toPng(e)
      if (png) downloadBlob(png, fileName(e, 'png'))
    },
    // The host clipboard works without focusing the plugin iframe.
    copyPng: async (e: ToolbarEvent) => {
      const png = await toPng(e)
      if (!png) return
      await copy(
        () =>
          host.navigator.clipboard.write([
            new host.ClipboardItem({ 'image/png': png }),
          ]),
        'PNG',
      )
    },
    copySource: async (e: ToolbarEvent) => {
      const source = await getMermaidString(e.dataset.uuid)
      if (!source) return
      await copy(
        () => host.navigator.clipboard.writeText(source),
        'Mermaid source',
      )
    },
  })

  logseq.Editor.registerSlashCommand(
    'Mermaid: Draw mermaid diagram',
    async (e) => {
      await logseq.Editor.insertAtEditingCursor(
        `{{renderer :mermaid_${e.uuid}, ${DEFAULT_SCALE}}}`,
      )
      setTimeout(async () => {
        await logseq.Editor.insertBlock(
          e.uuid,
          `\`\`\`mermaid
\`\`\``,
          {
            sibling: false,
          },
        )
      }, 10)
    },
  )

  logseq.App.onThemeModeChanged(({ mode }) => {
    mermaidInitAndChangeTheme(host, mode)
  })

  const toFragment = (html: string) => {
    const template = host.document.createElement('template')
    template.innerHTML = html
    return template.content
  }

  let renderCount = 0

  logseq.App.onMacroRendererSlotted(
    async ({ slot, payload: { uuid, arguments: args } }) => {
      const [type, scaleArg] = args
      if (!type?.startsWith(':mermaid_')) return
      const render = `${++renderCount}`

      // When the block re-renders, Logseq may give the slot element a new id
      // but keep the node, so a diagram injected earlier is still inside it.
      const findContainer = () =>
        host.document
          .getElementById(slot)
          ?.querySelector<HTMLElement>('.mermaid-plugin__diagram')

      const source = await getMermaidString(uuid)
      let container = findContainer()
      if (!source) {
        // The source was emptied or deleted: remove the stale diagram.
        if (container)
          logseq.provideUI({ key: container.id, slot, template: '' })
        return
      }

      if (!container) {
        const id = `mermaid-plugin-${render}`
        logseq.provideUI({
          key: id,
          slot,
          reset: true,
          template: diagramTemplate(id, uuid),
        })
        container = await waitFor(() => host.document.getElementById(id))
        if (!container) return
      }
      container.dataset.scale = `${parseScale(scaleArg)}`
      container.dataset.render = render

      const userConfigs = await logseq.App.getUserConfigs()
      mermaidInitAndChangeTheme(host, userConfigs.preferredThemeMode)

      const renderId = `mermaid-render-${render}`
      let content: DocumentFragment
      try {
        content = toFragment((await mermaid.render(renderId, source)).svg)
        const svg = content.querySelector('svg')
        if (svg) namespaceSvgIds(svg, `mermaid-${render}`)
      } catch (error) {
        host.document.getElementById(`d${renderId}`)?.remove()
        content = toFragment(
          `<pre class="mermaid-plugin__error">Mermaid error: ${escapeHtml(String(error))}</pre>`,
        )
      }

      // Skip the result if a newer render of this slot started meanwhile.
      if (container.isConnected && container.dataset.render === render)
        container.replaceChildren(content)
    },
  )
}

logseq.ready(main).catch(console.error)
