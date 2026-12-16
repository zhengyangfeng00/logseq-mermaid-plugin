# logseq-mermaid-plugin
![Version](https://img.shields.io/github/v/release/benjypng/logseq-mermaid-plugin?style=flat-square&color=0969da) ![Downloads](https://img.shields.io/github/downloads/benjypng/logseq-mermaid-plugin/total?style=flat-square&color=orange) ![License](https://img.shields.io/github/license/benjypng/logseq-mermaid-plugin?style=flat-square)

> Render Mermaid diagrams on-the-fly as sharp, zoomable vector images.

---

## 🍴 About this fork
This fork of [benjypng/logseq-mermaid-plugin](https://github.com/benjypng/logseq-mermaid-plugin) changes how diagrams are displayed and exported:

- **Vector display**: Diagrams are shown as inline SVG instead of a rasterized PNG, so they stay sharp at any size. Wide diagrams scale down to fit the block and keep their aspect ratio.
- **All diagram types**: Diagrams that use HTML labels (`foreignObject`), such as mindmaps, timelines and flowcharts with HTML labels, display correctly.
- **Hover toolbar**: Each diagram has a toolbar to preview, download SVG, download PNG, copy PNG and copy the Mermaid source.
- **Zoom preview**: The preview opens a full-screen view. Zoom with the mouse wheel, drag to pan, use the buttons to zoom, fit or reset, and press Esc to close. Double-click a diagram to open it directly.
- **Scale is the PNG export resolution**: The number in the renderer macro now sets the resolution of PNG downloads and copies. It no longer affects the display.

Existing `{{renderer :mermaid_<uuid>, N}}` blocks keep working without changes.

## ✨ Features
- **Sharp Rendering**: Renders Mermaid diagrams as vector graphics directly in your blocks.
- **Theme Aware**: Automatically detects your Logseq theme (Light/Dark) and adjusts the Mermaid colors to match.
- **Easy Export**: Download diagrams as SVG or PNG, or copy them to the clipboard. Exports use the current page background, so dark-theme diagrams stay readable.

## 📸 Screenshots / Demo
![](./screenshots/demo.gif)

## ⚙️ Installation
1. Open Logseq.
2. Go to the **Marketplace** (Plugins > Marketplace).
3. Search for **logseq-mermaid-plugin**.
4. Click **Install**.

## 🛠 Usage & Settings
1. Type `/Draw mermaid diagram`.
2. Enter your mermaid code into the code block in the child block.
3. Optionally change the PNG export scale (default is 3).
   * Example: `{{renderer :mermaid_66b0fcff-ea9e-4909-9aab-554186001e73, 3}}`
   * Increasing the number increases the resolution of downloaded and copied PNGs.
4. Hover over the diagram to use the toolbar.

#### ⚠️ Known Limitations
PNG export draws the SVG onto a canvas. If the browser refuses to convert a diagram, download the SVG instead.

## ☕️ Support
If you enjoy this plugin, please consider supporting the development!

<div align="center">
  <a href="https://github.com/sponsors/benjypng"><img src="https://img.shields.io/badge/Sponsor-GitHub-ea4aaa?style=for-the-badge&logo=github" alt="Sponsor on Github" /></a>&nbsp;<a href="https://www.buymeacoffee.com/hkgnp.dev"><img src="https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black" alt="Buy Me a Coffee" /></a>
</div>

## 🤝 Contributing
Issues are welcome. If you find a bug, please open an issue. Pull requests are not accepted at the moment as I am not able to commit to reviewing them in a timely fashion.

## ❤️ Credits
- [Mermaid.js](https://mermaid.js.org/) for the incredible diagramming and charting tool.
