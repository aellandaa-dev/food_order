import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'
import { Minus, Plus, Utensils, type LucideIcon } from 'lucide-react'
import type { OrderStatus } from './data'

export const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(' ')

export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span className="inline-flex items-center gap-2 font-bold tracking-tight">
      <span className={cx('grid place-items-center rounded-xl bg-accent text-white', size === 'lg' ? 'size-12' : 'size-8')}>
        <Utensils size={size === 'lg' ? 24 : 17} strokeWidth={2.4} />
      </span>
      <span className={size === 'lg' ? 'text-2xl' : 'text-lg'}>Santap</span>
    </span>
  )
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' | 'soft'; block?: boolean; small?: boolean }
export function Button({ variant = 'primary', block, small, className, ...p }: BtnProps) {
  return (
    <button
      {...p}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none',
        small ? 'h-9 px-4 text-sm' : 'h-12 px-6 text-[15px]',
        block && 'w-full',
        variant === 'primary' && 'bg-accent text-white hover:bg-accent-dark',
        variant === 'soft' && 'bg-accent-soft text-accent-dark hover:bg-[#ffe6d4]',
        variant === 'ghost' && 'bg-white text-ink border border-line hover:bg-canvas',
        variant === 'danger' && 'bg-white text-red-600 border border-line hover:bg-red-50',
        className,
      )}
    />
  )
}

export function Field({ label, error, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-muted">{label}</span>
      <input {...p} className={cx('h-12 w-full rounded-xl border bg-white px-4 text-[15px] outline-none transition placeholder:text-[#a1a1a6] focus:border-accent focus:ring-4 focus:ring-accent/15', error ? 'border-red-400' : 'border-line')} />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  )
}

const badge: Record<OrderStatus, string> = {
  'Menunggu Konfirmasi': 'bg-amber-50 text-amber-700',
  Diproses: 'bg-blue-50 text-blue-700',
  Selesai: 'bg-green-50 text-green-700',
  Dibatalkan: 'bg-red-50 text-red-600',
}
export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={cx('inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold', badge[status])}>{status}</span>
}

export function Stepper({ value, onChange, min = 0 }: { value: number; onChange: (n: number) => void; min?: number }) {
  const b = 'grid size-9 place-items-center rounded-full bg-white border border-line text-ink hover:bg-canvas disabled:opacity-40'
  return (
    <div className="inline-flex items-center gap-3">
      <button aria-label="Kurangi" className={b} disabled={value <= min} onClick={() => onChange(value - 1)}><Minus size={16} /></button>
      <span className="w-6 text-center font-semibold tabular-nums">{value}</span>
      <button aria-label="Tambah" className={b} onClick={() => onChange(value + 1)}><Plus size={16} /></button>
    </div>
  )
}

export function Empty({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <div className="mb-4 grid size-20 place-items-center rounded-full bg-accent-soft text-accent"><Icon size={34} /></div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-1 mb-6 max-w-xs text-sm text-muted">{text}</p>
      {action}
    </div>
  )
}

export const Card = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => (
  <div {...p} className={cx('rounded-2xl bg-white shadow-soft', className)} />
)
