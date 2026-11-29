const paths = {
  air: 'M2 7h12a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M2 17h10a3 3 0 1 1-3 3',
  home: 'm3 10 9-7 9 7v10H6V10m4 10v-6h4v6',
  chart: 'M3 21h18M6 17v-5m6 5V4m6 13V8',
  trend: 'm3 16 6-6 4 4 8-9m-6 0h6v6',
  layers: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
  calendar: 'M4 6h16v15H4zM4 10h16M8 3v5m8-5v5m-8 6h2m4 0h2m-8 3h2',
  nodes: 'M10 8 6 16m8-8 4 8M8 18h8M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM5 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm14 0a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  pin: 'M19 9c0 5-7 11-7 11S5 14 5 9a7 7 0 1 1 14 0Zm-4 0a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  map: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15',
  book: 'M12 6C9 4 5 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-2-1-6-1-9 1Zm0 0v14',
  flask: 'M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 15h8',
  sun: 'M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2m-8 1a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z',
  moon: 'M20 15a8 8 0 0 1-11-11 9 9 0 1 0 11 11Z',
  monitor: 'M3 4h18v12H3zM8 20h8m-4-4v4',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm5 5 14 14M19 5 5 19',
  chevronLeft: 'm15 6-6 6 6 6',
  chevronRight: 'm9 6 6 6-6 6',
  info: 'M12 11v6m0-10h.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z',
  check: 'm7 12 3 3 7-7m5 4a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  peak: 'M3 20h18L12 4 3 20Zm9-10v4m0 3h.01',
  reset: 'M3 11a9 9 0 1 1 2 7M3 5v6h6',
}

export default function Icon({ name, size = 20, className }) {
  return <svg aria-hidden="true" className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}
