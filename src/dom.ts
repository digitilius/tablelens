export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  opts?: {
    className?: string
    attrs?: Record<string, string>
    text?: string
    children?: Node[]
  },
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  if (opts?.className) node.className = opts.className
  if (opts?.attrs) {
    for (const [k, v] of Object.entries(opts.attrs)) {
      node.setAttribute(k, v)
    }
  }
  if (opts?.text !== undefined) node.textContent = opts.text
  if (opts?.children) {
    for (const c of opts.children) node.appendChild(c)
  }
  return node
}

export function clearElement(node: HTMLElement): void {
  while (node.firstChild) node.removeChild(node.firstChild)
}

export function severityClass(severity?: string): string {
  if (severity === 'critical') return 'tl-anomaly--critical'
  if (severity === 'warning') return 'tl-anomaly--warning'
  if (severity === 'info') return 'tl-anomaly--info'
  return 'tl-anomaly--default'
}