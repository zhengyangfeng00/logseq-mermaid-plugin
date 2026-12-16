import type { BlockEntity } from '@logseq/libs/dist/LSPlugin'

// The first fenced block: opening fence line, body, closing fence line.
const FENCED_BLOCK = /^\s*```[^\n]*\n([\s\S]*?)^\s*```/m
const OPENING_FENCE = /^\s*```[^\n]*\n?/

/** Returns the Mermaid source inside a ```mermaid fenced block. */
export const extractMermaidSource = (content: string) => {
  const fenced = content.match(FENCED_BLOCK)
  return (fenced?.[1] ?? content.replace(OPENING_FENCE, '')).trim()
}

/** Reads the Mermaid source from the first child of the macro block. */
export const getMermaidString = async (uuid: string) => {
  const mermaidBlock = await logseq.Editor.getBlock(uuid, {
    includeChildren: true,
  })
  const [codeBlock] = (mermaidBlock?.children ?? []) as BlockEntity[]
  if (!codeBlock) return

  const content =
    codeBlock.fullTitle ?? codeBlock.title ?? codeBlock.content ?? ''
  return extractMermaidSource(content) || undefined
}
