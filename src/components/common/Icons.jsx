function Icon({ className = 'h-5 w-5', children, ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      {children}
    </svg>
  )
}

export function ArrowRight({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="M4 12h16" />
      <path d="m13 5 7 7-7 7" />
    </Icon>
  )
}

export function ArrowLeft({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="M20 12H4" />
      <path d="m11 19-7-7 7-7" />
    </Icon>
  )
}

export function BookOpen({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="M12 7v14" />
      <path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H11a1 1 0 0 1 1 1v17a1 1 0 0 0-1-1H5.5A2.5 2.5 0 0 1 3 17.5Z" />
      <path d="M21 5.5A2.5 2.5 0 0 0 18.5 3H13a1 1 0 0 0-1 1v17a1 1 0 0 1 1-1h5.5A2.5 2.5 0 0 0 21 17.5Z" />
    </Icon>
  )
}

export function Compass({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5Z" />
    </Icon>
  )
}

export function Info({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </Icon>
  )
}

export function Menu({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </Icon>
  )
}

export function Close({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="m6 6 12 12" />
      <path d="m18 6-12 12" />
    </Icon>
  )
}

export function Check({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="m5 12 4.5 4.5L19 7" />
    </Icon>
  )
}

export function Sparkles({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="m12 4 1.6 4.4L18 10l-4.4 1.6L12 16l-1.6-4.4L6 10l4.4-1.6Z" />
      <path d="m18.5 15 .7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z" />
    </Icon>
  )
}

export function Search({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </Icon>
  )
}

export function Star({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="m12 3.5 2.6 5.3 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8Z" />
    </Icon>
  )
}

export function Download({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M4 20h16" />
    </Icon>
  )
}

export function Upload({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="M12 21V9" />
      <path d="m7 14 5-5 5 5" />
      <path d="M4 4h16" />
    </Icon>
  )
}

export function Link({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1 1" />
      <path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1-1" />
    </Icon>
  )
}

export function Users({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <path d="M16 5.3a3.2 3.2 0 0 1 0 5.4" />
      <path d="M17.5 14.4a5.5 5.5 0 0 1 3 4.6" />
    </Icon>
  )
}

export function Github({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="M9 19c-4.5 1.4-4.5-2.2-6-2.8" />
      <path d="M15 21v-3.4a3 3 0 0 0-.9-2.4c3-.3 6.1-1.5 6.1-6.6a5.1 5.1 0 0 0-1.4-3.5 4.7 4.7 0 0 0-.1-3.5s-1.1-.3-3.6 1.4a12.3 12.3 0 0 0-6.4 0C6.2 1.3 5.1 1.6 5.1 1.6a4.7 4.7 0 0 0-.1 3.5A5.1 5.1 0 0 0 3.6 8.6c0 5.1 3.1 6.3 6.1 6.6a3 3 0 0 0-.9 2.4V21" />
    </Icon>
  )
}

export function Home({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="m3 10.5 9-7 9 7" />
      <path d="M5 9.5V21h5v-6h4v6h5V9.5" />
    </Icon>
  )
}

export function Layers({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="m12 3 9 5-9 5-9-5Z" />
      <path d="m3 13 9 5 9-5" />
      <path d="m3 17 9 5 9-5" />
    </Icon>
  )
}

export function Refresh({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="M20 11a8 8 0 1 0-2.4 6.3" />
      <path d="M20 4v7h-7" />
    </Icon>
  )
}

export function AlertTriangle({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="M10.3 3.9 2.5 17.4A1.6 1.6 0 0 0 3.9 20h16.2a1.6 1.6 0 0 0 1.4-2.6L13.7 3.9a1.6 1.6 0 0 0-2.8 0Z" />
      <path d="M12 9v4" />
      <path d="M12 16.5h.01" />
    </Icon>
  )
}

export function ImageOff({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="M3 3l18 18" />
      <path d="M21 15V6a2 2 0 0 0-2-2H8" />
      <path d="M3 8v10a2 2 0 0 0 2 2h11" />
      <path d="m3 16 4.5-4.5" />
      <path d="m13.5 13.5 2 2" />
    </Icon>
  )
}

export function Filter({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="M4 6h16" />
      <path d="M7 12h10" />
      <path d="M10 18h4" />
    </Icon>
  )
}

export function WifiOff({ className, ...props }) {
  return (
    <Icon className={className} {...props}>
      <path d="M2 8.8a16 16 0 0 1 4-2.4" />
      <path d="M8.5 4.4A16 16 0 0 1 22 8.8" />
      <path d="M5 12.5a11 11 0 0 1 3.2-1.9" />
      <path d="M13.4 10.2a11 11 0 0 1 5.6 2.3" />
      <path d="M8.5 16.3a6 6 0 0 1 7 0" />
      <path d="M12 20h.01" />
      <path d="M3 3l18 18" />
    </Icon>
  )
}
