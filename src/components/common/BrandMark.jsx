export function BrandMark({ className = 'h-10 w-10', title }) {
  const labelled = Boolean(title)

  return (
    <svg
      viewBox="0 0 128 128"
      className={className}
      role={labelled ? 'img' : undefined}
      aria-hidden={labelled ? undefined : 'true'}
      aria-label={labelled ? title : undefined}
      focusable="false"
    >
      {labelled ? <title>{title}</title> : null}
      <circle cx="64" cy="64" r="60" fill="#F5F4EF" />
      <path d="M4 64a60 60 0 0 1 120 0Z" fill="#E3350D" />
      <path
        d="M20 46a48 48 0 0 1 34-26"
        fill="none"
        stroke="#FFFFFF"
        strokeLinecap="round"
        strokeWidth="5"
        opacity="0.25"
      />
      <rect x="4" y="57" width="120" height="14" fill="#1B1B19" />
      <circle cx="64" cy="64" r="24" fill="#1B1B19" />
      <circle cx="64" cy="64" r="16" fill="#3E82C4" />
      <circle cx="64" cy="64" r="16" fill="none" stroke="#79B7EE" strokeWidth="2" opacity="0.7" />
      <circle cx="58" cy="58" r="4.5" fill="#FFFFFF" opacity="0.85" />
      <circle cx="64" cy="64" r="60" fill="none" stroke="#1B1B19" strokeWidth="4" />
    </svg>
  )
}
