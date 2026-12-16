export type HostWindow = Window &
  typeof globalThis & {
    mermaid?: {
      initialize: (config: Record<string, unknown>) => void
      render: (id: string, text: string) => Promise<{ svg: string }>
    }
  }

/** Poll until `get` returns a value; resolves to undefined after `tries`. */
export const waitFor = async <T>(
  get: () => T | null | undefined,
  tries = 40,
  interval = 50,
): Promise<T | undefined> => {
  for (let i = 0; i < tries; i++) {
    const value = get()
    if (value) return value
    await new Promise((resolve) => setTimeout(resolve, interval))
  }
  return undefined
}
