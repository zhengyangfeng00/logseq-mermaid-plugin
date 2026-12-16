import type { HostWindow } from './host'

export const mermaidInitAndChangeTheme = (
  host: HostWindow,
  theme: 'dark' | 'light',
) => {
  host.mermaid?.initialize({
    startOnLoad: false,
    theme: theme === 'dark' ? 'dark' : 'default',
  })
}
