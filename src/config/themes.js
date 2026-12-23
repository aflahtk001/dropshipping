export const THEMES = {
  Charcoal: {
    heroBg: '#434345', heroText: '#FFFFFF',
    cardBg: '#F1F1F2', cardText: '#1F1F21',
    accentBg: '#3A3A3C', accentText: '#FFFFFF',
    badgeBg: '#E4E4E7',
  },
  Sage: {
    heroBg: '#5E7263', heroText: '#FFFFFF',
    cardBg: '#EEF2EC', cardText: '#26332A',
    accentBg: '#4A5D4F', accentText: '#FFFFFF',
    badgeBg: '#D9E3D8',
  },
  'Warm Sand': {
    heroBg: '#D9C3A3', heroText: '#3A2C1A',
    cardBg: '#FAF4EA', cardText: '#3A2C1A',
    accentBg: '#8A6234', accentText: '#FFFFFF',
    badgeBg: '#EFE0C8',
  },
  'Soft Blush': {
    heroBg: '#EBC7C7', heroText: '#47262B',
    cardBg: '#FCF1F1', cardText: '#47262B',
    accentBg: '#A34F5E', accentText: '#FFFFFF',
    badgeBg: '#F5DADA',
  },
  'Deep Ocean': {
    heroBg: '#12405A', heroText: '#FFFFFF',
    cardBg: '#EAF2F6', cardText: '#0F2C3D',
    accentBg: '#0F4C6B', accentText: '#FFFFFF',
    badgeBg: '#CFE2EC',
  },
  Espresso: {
    heroBg: '#3E2A21', heroText: '#F9F1EA',
    cardBg: '#F5EEE9', cardText: '#33211A',
    accentBg: '#5A3B2D', accentText: '#FFFFFF',
    badgeBg: '#E5D5CA',
  },
}

export const DEFAULT_THEME = 'Charcoal'

export const isHex = (value) => /^#[0-9a-f]{6}$/i.test(value ?? '')

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const toHex = (rgb) =>
  '#' + rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('').toUpperCase()

/** Blend `amount` (0 to 1) of `target` into `hex`. */
const mix = (hex, target, amount) => {
  const t = toRgb(target)
  return toHex(toRgb(hex).map((c, i) => c + (t[i] - c) * amount))
}

const luminance = (hex) => {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const DARK = '#1B1B1D'
const readableOn = (bg) => (contrast(bg, '#FFFFFF') >= contrast(bg, DARK) ? '#FFFFFF' : DARK)

/** Darken a colour until it is legible against white, so pale picks still give a visible button.
 *  4.8 rather than the usual 4.5, because the page itself is slightly off-white. */
const legibleOnWhite = (hex) => {
  let out = hex
  while (contrast(out, '#FFFFFF') < 4.8) out = mix(out, '#000000', 0.08)
  return out
}

/** Full theme from a preset name or a custom #RRGGBB colour. Unknown values fall back to Charcoal. */
export function getTheme(value) {
  if (THEMES[value]) return THEMES[value]
  if (!isHex(value)) return THEMES[DEFAULT_THEME]

  const hex = value.toUpperCase()
  const accentBg = legibleOnWhite(hex)
  return {
    heroBg: hex,
    heroText: readableOn(hex),
    cardBg: mix(hex, '#FFFFFF', 0.92),
    cardText: mix(accentBg, '#000000', 0.6),
    accentBg,
    accentText: '#FFFFFF',
    badgeBg: mix(hex, '#FFFFFF', 0.8),
  }
}

/** Theme as CSS variables. Set on a wrapper, then use e.g. bg-(--accent-bg) inside it. */
export function themeVars(value) {
  const t = getTheme(value)
  return {
    '--card-bg': t.cardBg,
    '--card-text': t.cardText,
    '--accent-bg': t.accentBg,
    '--accent-text': t.accentText,
    '--badge-bg': t.badgeBg,
  }
}
