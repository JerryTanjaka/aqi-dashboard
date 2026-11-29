const cities = {
  Antananarivo: ['#3986f6', '#55a4ff'],
  Antsiranana: ['#b77d00', '#f2c14e'],
  Mahajanga: ['#9962e8', '#b781ff'],
  Toamasina: ['#e75496', '#ff76ad'],
  Toliara: ['#2f9a4a', '#6fd37a'],
}

const palette = Object.values(cities)

export function cityColor(name, theme = 'light') {
  const hash = [...(name ?? '')].reduce((value, char) => (Math.imul(31, value) + char.codePointAt(0)) >>> 0, 0)
  return (cities[name] ?? palette[hash % palette.length])[theme === 'dark' ? 1 : 0]
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function lerp(a, b, t) {
  return Math.round(a + (b - a) * t)
}

export function lerpColor(c1, c2, t) {
  const a = hexToRgb(c1)
  const b = hexToRgb(c2)
  return '#' + a.map((channel, index) => lerp(channel, b[index], t).toString(16).padStart(2, '0')).join('')
}

export const monthNames = {
  January: 'Janvier',
  February: 'Février',
  March: 'Mars',
  April: 'Avril',
  May: 'Mai',
  June: 'Juin',
  July: 'Juillet',
  August: 'Août',
  September: 'Septembre',
  October: 'Octobre',
  November: 'Novembre',
  December: 'Décembre',
}

export const monthOrder = {
  January: 1,
  February: 2,
  March: 3,
  April: 4,
  May: 5,
  June: 6,
  July: 7,
  August: 8,
  September: 9,
  October: 10,
  November: 11,
  December: 12,
  Janvier: 1,
  Février: 2,
  Mars: 3,
  Avril: 4,
  Mai: 5,
  Juin: 6,
  Juillet: 7,
  Août: 8,
  Septembre: 9,
  Octobre: 10,
  Novembre: 11,
  Décembre: 12,
}

export const dayNames = {
  Monday: 'Lundi',
  Tuesday: 'Mardi',
  Wednesday: 'Mercredi',
  Thursday: 'Jeudi',
  Friday: 'Vendredi',
  Saturday: 'Samedi',
  Sunday: 'Dimanche',
}

export function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

export function chartAxis({ vertical = false, title, maxTicksLimit = 7, beginAtZero = false } = {}) {
  const color = cssVar('--muted')
  return {
    beginAtZero,
    border: { display: false },
    ticks: { color, maxTicksLimit, maxRotation: 0, font: { size: 11 }, padding: 7 },
    grid: { display: vertical, color: cssVar('--grid'), drawTicks: false },
    title: { display: Boolean(title), text: title, color, font: { size: 11, weight: 600 } },
  }
}

export function chartOptions(locale) {
  return {
    locale,
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    color: cssVar('--muted'),
    font: { family: "'Instrument Sans', system-ui, sans-serif" },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: cssVar('--tooltip-bg'),
        titleColor: cssVar('--tooltip-fg'),
        bodyColor: cssVar('--tooltip-fg'),
        borderColor: cssVar('--tooltip-border'),
        borderWidth: 1,
        cornerRadius: 8,
        padding: 10,
      },
    },
  }
}

export const pollutantLabels = {
  pm2_5: 'PM₂.₅',
  pm10: 'PM₁₀',
  no2: 'NO₂',
  o3: 'O₃',
  co: 'CO',
  so2: 'SO₂',
  nh3: 'NH₃',
}

export function pollutantColor(key, theme) {
  const colors = Object.keys(pollutantLabels)
  const index = colors.indexOf(key)
  if (index < palette.length) return palette[Math.max(0, index)][theme === 'dark' ? 1 : 0]
  return theme === 'dark' ? ['#6ae59a', '#839dff'][index - 5] : ['#42a65e', '#557ddc'][index - 5]
}

export function matrixText(background) {
  const rgb = hexToRgb(background).map(channel => {
    const s = channel / 255
    return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4
  })
  const luminance = .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2]
  return luminance > .179 ? '#000' : '#fff'
}
