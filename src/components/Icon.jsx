const paths = {
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  arrowRight: 'M4 12h15M13 6l6 6-6 6',
  arrowUpRight: 'M7 17 17 7M8 7h9v9',
  search: 'M20 20l-4.2-4.2M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  check: 'M5 13l4 4L19 7',
  chevronDown: 'M6 9l6 6 6-6',
  truck: 'M2 7h11v9H2zM13 10h4l4 3v3h-8zM6 19a1.6 1.6 0 1 0 0-3.2A1.6 1.6 0 0 0 6 19ZM17 19a1.6 1.6 0 1 0 0-3.2A1.6 1.6 0 0 0 17 19Z',
  instagram:
    'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM17.2 6.8h.01',
  chat: 'M4 5h16v11H9l-5 4V5Z',
  pin: 'M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2',
}

export function Icon({ name, size = 20, className = '' }) {
  const d = paths[name]
  if (!d) return null

  return (
    <svg
      className={`icon ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={d} />
    </svg>
  )
}

/** Carrito original del negocio, usado como máscara para heredar el color del tema. */
export function CartIcon({ size = 22 }) {
  return (
    <span
      className="icon-cart"
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  )
}
