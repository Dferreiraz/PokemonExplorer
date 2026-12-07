import { Link } from 'react-router'
import { cn } from '../../lib/cn'

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-tight transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none'

const variants = {
  primary:
    'bg-brand-yellow text-ink-950 shadow-button-yellow hover:bg-brand-yellow/90 active:translate-y-1 active:shadow-none',
  retro:
    'border-2 border-black bg-cream text-brand-red-deep shadow-pokedex-button hover:bg-white active:translate-y-1 active:shadow-none',
  outline:
    'border border-line bg-white/5 text-cream hover:border-cream/40 hover:bg-white/10',
  ghost: 'text-muted hover:bg-white/5 hover:text-cream',
}

const sizes = {
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
}

export function Button({
  to,
  href,
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) {
  const classes = cn(base, variants[variant], sizes[size], className)

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    )
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  )
}
