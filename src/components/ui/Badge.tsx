import { cn } from '@/lib/utils'

type Variant = 'neutral' | 'success' | 'warning' | 'danger' | 'info'

export function Badge({
  variant = 'neutral',
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium',
        variant === 'neutral' && 'border-zinc-200 bg-zinc-50 text-zinc-700',
        variant === 'info' && 'border-blue-200 bg-blue-50 text-blue-700',
        variant === 'success' && 'border-emerald-200 bg-emerald-50 text-emerald-700',
        variant === 'warning' && 'border-amber-200 bg-amber-50 text-amber-700',
        variant === 'danger' && 'border-red-200 bg-red-50 text-red-700',
        className,
      )}
      {...props}
    />
  )
}

