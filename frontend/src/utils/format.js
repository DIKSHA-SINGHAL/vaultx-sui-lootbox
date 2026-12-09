/**
 * utils/format.js
 * Small display helpers.
 */

/** "0xf97d…bd9a" */
export function shortAddr(address) {
  if (!address) return ''
  return address.slice(0, 6) + '…' + address.slice(-4)
}

/** On-chain ms timestamp → "Mar 25, 2026" */
export function fmtDate(ts) {
  const n = Number(ts)
  if (!n) return '—'
  return new Date(n).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

/** MIST (bigint | number | string) → SUI string with 4 decimals */
export function mistsToSui(mist) {
  return (Number(mist) / 1_000_000_000).toFixed(4)
}
