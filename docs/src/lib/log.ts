/** The one client logger: warnings and errors in development builds, silent in production. */
const enabled = !import.meta.env.PROD

export const log = {
  warn: (...args: unknown[]): void => {
    // eslint-disable-next-line no-console -- the one console sink
    if (enabled) console.warn(...args)
  },
  error: (...args: unknown[]): void => {
    // eslint-disable-next-line no-console -- the one console sink
    if (enabled) console.error(...args)
  },
}
