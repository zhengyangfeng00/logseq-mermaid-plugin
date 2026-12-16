// Injected into the host document with `logseq.provideStyle`.
export const styles = `
/* Macro slots shrink to fit their content, which would squeeze the
   width="100%" SVG to 300px. Let the slot span the block instead. */
.lsp-hook-ui-slot:has(.mermaid-plugin),
.lsp-hook-ui-slot [data-injected-ui]:has(> .mermaid-plugin) {
  display: flex;
  width: 100%;
}

.mermaid-plugin {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
}

.mermaid-plugin__diagram {
  display: flex;
  justify-content: center;
}

.mermaid-plugin__diagram[data-state='ready'] {
  min-height: 28px;
}

.mermaid-plugin__diagram:not([data-state='ready']) + .mermaid-plugin__toolbar {
  display: none;
}

.mermaid-plugin__diagram > svg {
  max-width: 100%;
  height: auto;
}

.mermaid-plugin__error {
  margin: 0;
  white-space: pre-wrap;
  font-size: 0.85em;
  color: var(--ls-error-text-color, #e53e3e);
}

.mermaid-plugin__toolbar,
.mermaid-plugin__preview-controls {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--ls-border-color, #ccc);
  border-radius: 6px;
  background: var(--ls-secondary-background-color, #f5f5f5);
  color: var(--ls-primary-text-color, #333);
  font-size: 12px;
}

.mermaid-plugin__toolbar {
  position: absolute;
  top: 4px;
  right: 4px;
  visibility: hidden;
}

.mermaid-plugin:hover .mermaid-plugin__toolbar {
  visibility: visible;
}

.mermaid-plugin__toolbar button,
.mermaid-plugin__preview-controls button {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  min-width: 24px;
  height: 24px;
  padding: 0 4px;
  justify-content: center;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
  opacity: 0.75;
  cursor: pointer;
}

.mermaid-plugin__toolbar button:hover,
.mermaid-plugin__preview-controls button:hover {
  opacity: 1;
  background: var(--ls-tertiary-background-color, #e5e5e5);
}

.mermaid-plugin__toolbar svg {
  width: 16px;
  height: 16px;
}

.mermaid-plugin__preview {
  position: fixed;
  inset: 0;
  z-index: 9999;
  overflow: hidden;
  background: var(--ls-primary-background-color, #fff);
  cursor: grab;
  user-select: none;
  touch-action: none;
}

.mermaid-plugin__preview.is-panning {
  cursor: grabbing;
}

.mermaid-plugin__preview-stage {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
}

.mermaid-plugin__preview-stage > svg {
  display: block;
}

.mermaid-plugin__preview-controls {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 4px;
  cursor: default;
}

.mermaid-plugin__preview-zoom {
  min-width: 44px;
  text-align: center;
  opacity: 0.75;
}
`
