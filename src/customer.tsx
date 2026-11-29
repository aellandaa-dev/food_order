import { useMemo, useState, type ReactNode } from 'react'
import { ArrowLeft, ChevronRight, ClipboardList, Home, LayoutGrid, LogOut, Search, ShoppingBag, ShoppingCart, User as UserIcon, Wallet, Banknote, Check, UtensilsCrossed, Bike } from 'lucide-react'
import { CATEGORIES, orderTotal, rp, type Category, type Menu } from './data'
import { useStore } from './store'
import { Button, Card, Empty, Field, Logo, Stepper, StatusBadge, cx } from './ui'

const tabs = [
  { to: '/home', label: 'Beranda', icon: Home },
  { to: '/catalog', label: 'Katalog', icon: LayoutGrid },
  { to: '/cart', label: 'Keranjang', icon: ShoppingCart },
  { to: '/orders', label: 'Pesanan', icon: ClipboardList },
  { to: '/profile', label: 'Profil', icon: UserIcon },
]

function Shell({ children, active, back, title }: { children: ReactNode; active?: string; back?: string; title?: string }) {
  const { go, cart, user } = useStore()
  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  const Badge = ({ n }: { n: number }) => n > 0 ? <span className="absolute -right-2 -top-1.5 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">{n}</span> : null
  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <header className="sticky top-0 z-20 border-b border-line bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4 md:h-16">
          {back ? (
            <button aria-label="Kembali" onClick={() => go(back)} className="grid size-9 place-items-center rounded-full bg-canvas md:hidden"><ArrowLeft size={18} /></button>
          ) : null}
          <button onClick={() => go('/home')} className={cx(back && 'hidden md:block')}><Logo /></button>
          {title && <h1 className="flex-1 text-center text-base font-semibold md:hidden">{title}</h1>}
          <nav className="mx-auto hidden gap-1 md:flex">
            {tabs.map((t) => (
              <button key={t.to} onClick={() => go(t.to)} className={cx('relative rounded-full px-4 py-2 text-sm font-medium transition', active === t.to ? 'bg-accent-soft text-accent-dark' : 'text-muted hover:text-ink')}>
                {t.label}{t.to === '/cart' && count > 0 && <span className="ml-1.5 rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-white">{count}</span>}
              </button>
            ))}
          </nav>
          <button onClick={() => go('/profile')} aria-label="Profil" className={cx('ml-auto grid size-9 place-items-center rounded-full bg-accent-soft text-sm font-bold text-accent-dark md:ml-0', title && 'ml-0')}>
            {user?.name[0]}
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 pt-5 md:pt-8">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {tabs.map((t) => (
            <button key={t.to} onClick={() => go(t.to)} className={cx('flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium', active === t.to ? 'text-accent' : 'text-[#8e8e93]')}>
              <span className="relative"><t.icon size={22} strokeWidth={active === t.to ? 2.4 : 1.8} />{t.to === '/cart' && <Badge n={count} />}</span>
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative">
      <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8e8e93]" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="Cari makanan atau minuman" className="h-12 w-full rounded-2xl border border-transparent bg-white pl-11 pr-4 text-[15px] shadow-soft outline-none focus:border-accent focus:ring-4 focus:ring-accent/15" />
    </div>
  )
}

function FoodCard({ m }: { m: Menu }) {
  const { go } = useStore()
  return (
    <Card className="flex flex-col overflow-hidden">
      <button onClick={() => go('/menu/' + m.id)} className="relative aspect-square overflow-hidden bg-canvas">
        <img src={m.image} alt={m.name} className={cx('size-full object-cover', !m.available && 'opacity-50 grayscale')} />
        {!m.available && <span className="absolute left-2 top-2 rounded-full bg-white px-2.5 py-1 text-xs font-semibold">Habis</span>}
      </button>
      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-1 text-[15px] font-semibold">{m.name}</h3>
        <p className="mt-0.5 font-semibold text-accent-dark">{rp(m.price)}</p>
        <Button small variant="soft" className="mt-3" block onClick={() => go('/menu/' + m.id)}>Lihat Detail</Button>
      </div>
    </Card>
  )
}
const Grid = ({ items }: { items: Menu[] }) => (
  <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">{items.map((m) => <FoodCard key={m.id} m={m} />)}</div>
)

const catIcon: Record<Category, string> = { Nasi: '/food/nasi-goreng.jpg', Mie: '/food/mie-goreng.jpg', 'Sate & Sup': '/food/bakso.jpg', Minuman: '/food/es-teh.jpg' }

export function HomePage() {
  const { menus, go, user } = useStore()
  const [q, setQ] = useState('')
  const found = menus.filter((m) => m.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <Shell active="/home">
      <p className="text-sm text-muted">Halo, {user?.name.split(' ')[0]}</p>
      <h2 className="mb-4 text-2xl font-bold tracking-tight md:text-3xl">Mau makan apa hari ini?</h2>
      <SearchBar value={q} onChange={setQ} />
      {q ? (
        <section className="mt-6">
          <h3 className="mb-3 text-lg font-semibold">Hasil pencarian</h3>
          {found.length ? <Grid items={found} /> : <Empty icon={Search} title="Menu tidak ditemukan" text={`Tidak ada hasil untuk "${q}". Coba kata kunci lain.`} />}
        </section>
      ) : (
        <>
          <div className="relative mt-5 flex items-center overflow-hidden rounded-3xl bg-accent p-6 text-white md:p-10">
            <div className="relative z-10 max-w-[60%]">
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">Gratis ongkir</span>
              <h3 className="mt-3 text-xl font-bold leading-tight md:text-3xl">Gratis ongkir untuk pesanan di atas Rp 50.000</h3>
              <button onClick={() => go('/catalog')} className="mt-4 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-accent-dark">Pesan Sekarang</button>
            </div>
            <img src="/food/ayam-geprek.jpg" alt="" className="absolute -right-8 top-1/2 size-48 -translate-y-1/2 rounded-full border-4 border-white/40 object-cover md:right-10 md:size-64" />
          </div>
          <section className="mt-7">
            <h3 className="mb-3 text-lg font-semibold">Kategori</h3>
            <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
              {CATEGORIES.map((c) => (
                <button key={c} onClick={() => go('/catalog?c=' + encodeURIComponent(c))} className="flex shrink-0 items-center gap-2.5 rounded-2xl bg-white p-2 pr-5 shadow-soft">
                  <img src={catIcon[c]} alt="" className="size-11 rounded-xl object-cover" />
                  <span className="text-sm font-semibold">{c}</span>
                </button>
              ))}
            </div>
          </section>
          <section className="mt-7">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Makanan Populer</h3>
              <button onClick={() => go('/catalog')} className="flex items-center text-sm font-medium text-accent-dark">Lihat semua <ChevronRight size={16} /></button>
            </div>
            <Grid items={menus.filter((m) => m.available).slice(0, 4)} />
          </section>
        </>
      )}
    </Shell>
  )
}

export function CatalogPage() {
  const { menus, path } = useStore()
  const initial = new URLSearchParams(path.split('?')[1] || '').get('c') || 'Semua'
  const [cat, setCat] = useState(initial)
  const [q, setQ] = useState('')
  const list = menus.filter((m) => (cat === 'Semua' || m.category === cat) && m.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <Shell active="/catalog">
      <h2 className="mb-4 text-2xl font-bold tracking-tight">Katalog</h2>
      <SearchBar value={q} onChange={setQ} />
      <div className="-mx-4 mt-4 mb-5 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
        {['Semua', ...CATEGORIES].map((c) => (
          <button key={c} onClick={() => setCat(c)} className={cx('shrink-0 rounded-full px-4 py-2 text-sm font-medium transition', cat === c ? 'bg-accent text-white' : 'bg-white text-ink shadow-soft')}>{c}</button>
        ))}
      </div>
      {list.length ? <Grid items={list} /> : <Empty icon={Search} title="Menu tidak ditemukan" text="Coba ubah kata kunci atau pilih kategori lain." action={<Button small variant="ghost" onClick={() => { setQ(''); setCat('Semua') }}>Reset filter</Button>} />}
    </Shell>
  )
}

export function DetailPage({ id }: { id: number }) {
  const { menus, addToCart, go } = useStore()
  const m = menus.find((x) => x.id === id)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  if (!m) return <Shell back="/catalog"><Empty icon={UtensilsCrossed} title="Menu tidak ditemukan" text="Menu ini mungkin sudah dihapus." action={<Button onClick={() => go('/catalog')}>Ke Katalog</Button>} /></Shell>
  return (
    <Shell back="/catalog" title="Detail Menu">
      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <img src={m.image} alt={m.name} className="aspect-square w-full rounded-3xl object-cover shadow-soft" />
        <div className="flex flex-col">
          <span className="w-fit rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-dark">{m.category}</span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">{m.name}</h2>
          <p className="mt-1 text-2xl font-bold text-accent-dark">{rp(m.price)}</p>
          <p className="mt-4 leading-relaxed text-muted">{m.description}</p>
          <div className="mt-6 flex items-center justify-between rounded-2xl bg-white p-4 shadow-soft">
            <span className="font-medium">Jumlah</span>
            <Stepper value={qty} min={1} onChange={setQty} />
          </div>
          <div className="mt-auto pt-6">
            {m.available ? (
              <Button block onClick={() => { addToCart(m.id, qty); setAdded(true); setTimeout(() => go('/cart'), 500) }}>
                {added ? <><Check size={18} /> Ditambahkan</> : `Tambah ke Keranjang · ${rp(m.price * qty)}`}
              </Button>
            ) : <Button block disabled>Menu sedang tidak tersedia</Button>}
          </div>
        </div>
      </div>
    </Shell>
  )
}

export function CartPage() {
  const { cart, menus, setQty, go } = useStore()
  const items = Object.entries(cart).map(([id, qty]) => ({ m: menus.find((x) => x.id === +id)!, qty })).filter((i) => i.m)
  const total = items.reduce((s, i) => s + i.m.price * i.qty, 0)
  return (
    <Shell active="/cart">
      <h2 className="mb-4 text-2xl font-bold tracking-tight">Keranjang</h2>
      {!items.length ? (
        <Card><Empty icon={ShoppingBag} title="Keranjang masih kosong" text="Yuk pilih menu favoritmu dan tambahkan ke keranjang." action={<Button onClick={() => go('/catalog')}>Lihat Katalog</Button>} /></Card>
      ) : (
        <div className="grid items-start gap-5 md:grid-cols-[1fr_340px]">
          <div className="space-y-3">
            {items.map(({ m, qty }) => (
              <Card key={m.id} className="flex gap-3 p-3">
                <img src={m.image} alt="" className="size-20 rounded-xl object-cover" />
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <h3 className="truncate font-semibold">{m.name}</h3>
                    <p className="text-sm text-muted">{rp(m.price)}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <Stepper value={qty} onChange={(n) => setQty(m.id, n)} />
                    <span className="font-semibold">{rp(m.price * qty)}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <Card className="space-y-3 p-5 md:sticky md:top-24">
            <div className="flex justify-between text-sm text-muted"><span>Subtotal</span><span>{rp(total)}</span></div>
            <div className="flex justify-between text-sm text-muted"><span>Ongkir</span><span>Gratis</span></div>
            <div className="flex justify-between border-t border-line pt-3 text-lg font-bold"><span>Total Pembayaran</span><span>{rp(total)}</span></div>
            <Button block onClick={() => go('/checkout')}>Checkout</Button>
          </Card>
        </div>
      )}
    </Shell>
  )
}

export function CheckoutPage() {
  const { cart, menus, user, placeOrder, go } = useStore()
  const items = Object.entries(cart).map(([id, qty]) => ({ m: menus.find((x) => x.id === +id)!, qty })).filter((i) => i.m)
  const total = items.reduce((s, i) => s + i.m.price * i.qty, 0)
  const [f, setF] = useState({ customer: user?.name || '', address: '', phone: '' })
  const [pay, setPay] = useState<'COD' | 'Transfer'>('COD')
  const [err, setErr] = useState<Record<string, string>>({})
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })
  if (!items.length) return <Shell back="/cart" title="Checkout"><Card><Empty icon={ShoppingBag} title="Tidak ada pesanan" text="Tambahkan menu ke keranjang terlebih dahulu." action={<Button onClick={() => go('/catalog')}>Lihat Katalog</Button>} /></Card></Shell>
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const n: Record<string, string> = {}
    if (!f.customer.trim()) n.customer = 'Nama wajib diisi'
    if (f.address.trim().length < 10) n.address = 'Alamat lengkap minimal 10 karakter'
    if (!/^0\d{9,12}$/.test(f.phone.replace(/[\s-]/g, ''))) n.phone = 'Nomor telepon tidak valid (contoh: 081234567890)'
    setErr(n)
    if (Object.keys(n).length) return
    const id = placeOrder({ ...f, payment: pay })
    go('/orders/' + id)
  }
  return (
    <Shell back="/cart" title="Checkout">
      <h2 className="mb-4 hidden text-2xl font-bold tracking-tight md:block">Checkout</h2>
      <form onSubmit={submit} noValidate className="grid items-start gap-5 md:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <Card className="space-y-4 p-5">
            <h3 className="font-semibold">Data Pengiriman</h3>
            <Field label="Nama pembeli" value={f.customer} onChange={set('customer')} error={err.customer} />
            <Field label="Alamat pengiriman" placeholder="Jalan, nomor rumah, kecamatan" value={f.address} onChange={set('address')} error={err.address} />
            <Field label="Nomor telepon" type="tel" placeholder="0812-3456-7890" value={f.phone} onChange={set('phone')} error={err.phone} />
          </Card>
          <Card className="p-5">
            <h3 className="mb-3 font-semibold">Metode Pembayaran</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {([['COD', 'Bayar di tempat', Banknote], ['Transfer', 'Transfer bank', Wallet]] as const).map(([k, d, Icon]) => (
                <button type="button" key={k} onClick={() => setPay(k)} className={cx('flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition', pay === k ? 'border-accent bg-accent-soft' : 'border-line')}>
                  <Icon size={22} className={pay === k ? 'text-accent-dark' : 'text-muted'} />
                  <span><span className="block font-semibold">{k}</span><span className="text-xs text-muted">{d}</span></span>
                </button>
              ))}
            </div>
            {pay === 'Transfer' && <p className="mt-3 rounded-xl bg-canvas p-3 text-sm text-muted">Transfer ke BCA 123 456 7890 a.n. Warung Nusantara. Penjual akan mengonfirmasi pembayaran Anda.</p>}
          </Card>
        </div>
        <Card className="space-y-3 p-5 md:sticky md:top-24">
          <h3 className="font-semibold">Ringkasan Pesanan</h3>
          {items.map(({ m, qty }) => (
            <div key={m.id} className="flex justify-between gap-3 text-sm"><span className="text-muted">{qty}× {m.name}</span><span className="shrink-0">{rp(m.price * qty)}</span></div>
          ))}
          <div className="flex justify-between border-t border-line pt-3 text-lg font-bold"><span>Total</span><span>{rp(total)}</span></div>
          <Button block type="submit">Buat Pesanan</Button>
        </Card>
      </form>
    </Shell>
  )
}

export function OrdersPage() {
  const { orders, user, go } = useStore()
  const mine = orders.filter((o) => o.customer === user?.name)
  return (
    <Shell active="/orders">
      <h2 className="mb-4 text-2xl font-bold tracking-tight">Pesanan Saya</h2>
      {!mine.length ? (
        <Card><Empty icon={ClipboardList} title="Belum ada pesanan" text="Pesanan yang kamu buat akan muncul di sini." action={<Button onClick={() => go('/catalog')}>Mulai Pesan</Button>} /></Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {mine.map((o) => (
            <button key={o.id} onClick={() => go('/orders/' + o.id)} className="text-left">
              <Card className="p-4 transition hover:shadow-md">
                <div className="flex items-center justify-between"><span className="font-semibold">{o.id}</span><StatusBadge status={o.status} /></div>
                <p className="mt-1 text-sm text-muted">{o.date}</p>
                <p className="mt-3 line-clamp-1 text-sm text-muted">{o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}</p>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-3"><span className="text-sm text-muted">Total</span><span className="font-bold">{rp(orderTotal(o))}</span></div>
              </Card>
            </button>
          ))}
        </div>
      )}
    </Shell>
  )
}

export function OrderDetailPage({ id }: { id: string }) {
  const { orders, go } = useStore()
  const o = orders.find((x) => x.id === id)
  if (!o) return <Shell back="/orders"><Empty icon={ClipboardList} title="Pesanan tidak ditemukan" text="Periksa kembali nomor pesanan." action={<Button onClick={() => go('/orders')}>Kembali</Button>} /></Shell>
  const steps = ['Menunggu Konfirmasi', 'Diproses', 'Selesai']
  const cur = steps.indexOf(o.status)
  return (
    <Shell back="/orders" title="Detail Pesanan" active="/orders">
      <div className="mx-auto max-w-2xl space-y-4">
        <Card className="p-5">
          <div className="flex items-center justify-between"><div><p className="text-sm text-muted">Nomor pesanan</p><h2 className="text-xl font-bold">{o.id}</h2></div><StatusBadge status={o.status} /></div>
          <p className="mt-1 text-sm text-muted">{o.date}</p>
          {o.status === 'Dibatalkan' ? (
            <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">Pesanan ini dibatalkan oleh penjual.</p>
          ) : (
            <div className="mt-5 flex items-center">
              {steps.map((s, i) => (
                <div key={s} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center gap-1.5">
                    <span className={cx('grid size-8 place-items-center rounded-full', i <= cur ? 'bg-accent text-white' : 'bg-canvas text-muted')}>{i <= cur ? <Check size={16} /> : i === 2 ? <Bike size={16} /> : i + 1}</span>
                    <span className="w-16 text-center text-[11px] leading-tight text-muted">{s}</span>
                  </div>
                  {i < 2 && <span className={cx('mx-1 mb-5 h-0.5 flex-1', i < cur ? 'bg-accent' : 'bg-line')} />}
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card className="space-y-3 p-5">
          <h3 className="font-semibold">Item Pesanan</h3>
          {o.items.map((i) => (
            <div key={i.menuId} className="flex justify-between text-sm"><span>{i.qty}× {i.name}</span><span>{rp(i.price * i.qty)}</span></div>
          ))}
          <div className="flex justify-between border-t border-line pt-3 text-lg font-bold"><span>Total</span><span>{rp(orderTotal(o))}</span></div>
        </Card>
        <Card className="space-y-1 p-5 text-sm">
          <h3 className="mb-2 font-semibold">Pengiriman</h3>
          <p>{o.customer} · {o.phone}</p>
          <p className="text-muted">{o.address}</p>
          <p className="pt-2 text-muted">Pembayaran: <span className="font-medium text-ink">{o.payment}</span></p>
        </Card>
      </div>
    </Shell>
  )
}

export function ProfilePage() {
  const { user, logout, go, orders } = useStore()
  const n = orders.filter((o) => o.customer === user?.name).length
  return (
    <Shell active="/profile">
      <div className="mx-auto max-w-md space-y-4">
        <Card className="flex flex-col items-center p-6 text-center">
          <div className="grid size-20 place-items-center rounded-full bg-accent-soft text-3xl font-bold text-accent-dark">{user?.name[0]}</div>
          <h2 className="mt-3 text-xl font-bold">{user?.name}</h2>
          <p className="text-sm text-muted">{user?.email}</p>
          <span className="mt-3 rounded-full bg-canvas px-3 py-1 text-xs font-semibold">Pembeli</span>
        </Card>
        <Card className="divide-y divide-line">
          <button onClick={() => go('/orders')} className="flex w-full items-center justify-between p-4"><span className="flex items-center gap-3"><ClipboardList size={20} className="text-muted" /> Riwayat Pesanan</span><span className="flex items-center text-sm text-muted">{n} <ChevronRight size={18} /></span></button>
          <button onClick={() => { logout(); go('/login') }} className="flex w-full items-center gap-3 p-4 text-red-600"><LogOut size={20} /> Keluar</button>
        </Card>
      </div>
    </Shell>
  )
}
