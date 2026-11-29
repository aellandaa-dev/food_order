import { useState } from 'react'
import { Store as StoreIcon } from 'lucide-react'
import { Button, Field, Logo } from './ui'
import { useStore } from './store'

export function AuthPage({ mode, seller }: { mode: 'login' | 'register'; seller?: boolean }) {
  const { login, go } = useStore()
  const [f, setF] = useState({ name: '', email: '', password: '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const reg = mode === 'register'
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const n: Record<string, string> = {}
    if (reg && f.name.trim().length < 2) n.name = 'Nama minimal 2 karakter'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) n.email = 'Format email tidak valid'
    if (f.password.length < 6) n.password = 'Password minimal 6 karakter'
    setErr(n)
    if (Object.keys(n).length) return
    if (seller) { login({ name: 'Warung Nusantara', email: f.email, role: 'seller' }); go('/seller') }
    else { login({ name: reg ? f.name : 'Rina Maharani', email: f.email, role: 'customer' }); go('/home') }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-canvas p-5">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo size="lg" />
          <p className="mt-3 text-muted">{seller ? 'Masuk ke dashboard penjual' : reg ? 'Buat akun untuk mulai memesan' : 'Pesan makanan favoritmu, diantar cepat'}</p>
        </div>
        <form onSubmit={submit} noValidate className="space-y-4 rounded-3xl bg-white p-6 shadow-soft">
          <h1 className="text-xl font-bold">{seller ? 'Login Penjual' : reg ? 'Daftar' : 'Masuk'}</h1>
          {reg && <Field label="Nama lengkap" placeholder="Contoh: Rina Maharani" value={f.name} onChange={set('name')} error={err.name} />}
          <Field label="Email" type="email" placeholder="nama@email.com" value={f.email} onChange={set('email')} error={err.email} />
          <Field label="Password" type="password" placeholder="Minimal 6 karakter" value={f.password} onChange={set('password')} error={err.password} />
          <Button block type="submit">{reg ? 'Daftar' : 'Login'}</Button>
        </form>
        <div className="mt-6 space-y-3 text-center text-sm text-muted">
          {!seller && (
            <p>
              {reg ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
              <button className="font-semibold text-accent-dark" onClick={() => go(reg ? '/login' : '/register')}>{reg ? 'Login' : 'Daftar'}</button>
            </p>
          )}
          <button className="inline-flex items-center gap-1.5 font-medium text-ink/70 hover:text-ink" onClick={() => go(seller ? '/login' : '/seller/login')}>
            <StoreIcon size={15} /> {seller ? 'Masuk sebagai pembeli' : 'Masuk sebagai penjual'}
          </button>
          <p className="text-xs">Demo: isi email & password (min. 6 karakter) apa saja.</p>
        </div>
      </div>
    </div>
  )
}
