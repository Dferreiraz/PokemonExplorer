import { TYPE_LABELS_PT } from '../../api/normalize'
import { cn } from '../../lib/cn'
import { getTypeStyle } from '../../lib/typeStyles'

export function TypeBadge({ type, className }) {
  const style = getTypeStyle(type)

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-2xs font-medium',
        style.badge,
        className,
      )}
    >
      <span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full', style.dot)} />
      {TYPE_LABELS_PT[type] ?? type}
    </span>
  )
}
