import { useState, type ReactNode } from 'react'
import { ClipboardList, ImagePlus, LayoutDashboard, LogOut, Pencil, Plus, Search, Trash2, UtensilsCrossed } from 'lucide-react'
import { CATEGORIES, STATUSES, orderTotal, rp, type Menu, type OrderStatus } from './data'
import { useStore } from './store'
import { Button, Card, Empty, Field, Logo, StatusBadge, cx } from './ui'

const nav = [
  { to: '/seller', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/seller/menu', label: 'Kelola Menu', icon: UtensilsCrossed },
  { to: '/seller/orders', label: 'Kelola Pesanan', icon: ClipboardList },
]

function Shell({ title, active, children, action }: { title: string; active: string; children: ReactNode; action?: ReactNode }) {
  const { go, logout, user } = useStore()
  const out = () => { logout(); go('/seller/login') }
  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-white p-5 lg:flex">
        <div className="mb-8 px-2"><Logo /></div>
        <nav className="space-y-1">
          {nav.map((n) => (
            <button key={n.to} onClick={() => go(n.to)} className={cx('flex w-full items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium transition', active === n.to ? 'bg-accent-soft text-accent-dark' : 'text-muted hover:bg-canvas hover:text-ink')}>
              <n.icon size={20} /> {n.label}
            </button>
          ))}
        </nav>
        <button onClick={out} className="mt-auto flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium text-muted hover:bg-canvas hover:text-red-600"><LogOut size={20} /> Logout</button>
      </aside>
      <header className="sticky top-0 z-10 border-b border-line bg-white/85 backdrop-blur-xl">
        <div className="flex h-16 items-center gap-3 px-5 lg:px-8">
          <div className="lg:hidden"><Logo /></div>
          <h1 className="hidden text-xl font-bold tracking-tight lg:block">{title}</h1>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block"><p className="text-sm font-semibold leading-tight">{user?.name}</p><p className="text-xs text-muted">Penjual</p></div>
            <div className="grid size-10 place-items-center rounded-full bg-accent-soft font-bold text-accent-dark">{user?.name[0]}</div>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-t border-line px-3 py-2 lg:hidden [scrollbar-width:none]">
          {nav.map((n) => <button key={n.to} onClick={() => go(n.to)} className={cx('shrink-0 rounded-full px-4 py-1.5 text-sm font-medium', active === n.to ? 'bg-accent text-white' : 'text-muted')}>{n.label}</button>)}
          <button onClick={out} className="shrink-0 rounded-full px-4 py-1.5 text-sm font-medium text-muted">Logout</button>
        </nav>
      </header>
      <main className="p-5 lg:p-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold tracking-tight lg:hidden">{title}</h2>
          {action}
        </div>
        {children}
      </main>
    </div>
  )
}

const Th = ({ children, className }: { children?: ReactNode; className?: string }) => <th className={cx('px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted', className)}>{children}</th>
const Td = ({ children, className }: { children?: ReactNode; className?: string }) => <td className={cx('px-5 py-3.5 text-sm', className)}>{children}</td>

function OrderTable({ list }: { list: ReturnType<typeof useStore>['orders'] }) {
  const { go } = useStore()
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px]">
        <thead className="border-b border-line bg-canvas/50"><tr><Th>No. Pesanan</Th><Th>Pembeli</Th><Th>Tanggal</Th><Th>Total</Th><Th>Status</Th><Th className="text-right">Aksi</Th></tr></thead>
        <tbody className="divide-y divide-line">
          {list.map((o) => (
            <tr key={o.id} className="hover:bg-canvas/40">
              <Td className="font-semibold">{o.id}</Td><Td>{o.customer}</Td><Td className="text-muted">{o.date}</Td><Td className="font-medium">{rp(orderTotal(o))}</Td>
              <Td><StatusBadge status={o.status} /></Td>
              <Td className="text-right"><Button small variant="ghost" onClick={() => go('/seller/orders/' + o.id)}>Detail</Button></Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function DashboardPage() {
  const { menus, orders, go } = useStore()
  const c = (s: OrderStatus) => orders.filter((o) => o.status === s).length
  const stats = [['Total Menu', menus.length, 'text-ink'], ['Pesanan Baru', c('Menunggu Konfirmasi'), 'text-amber-600'], ['Pesanan Diproses', c('Diproses'), 'text-blue-600'], ['Pesanan Selesai', c('Selesai'), 'text-green-600']] as const
  return (
    <Shell title="Dashboard" active="/seller">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map(([l, v, col]) => (
          <Card key={l} className="p-5"><p className="text-sm text-muted">{l}</p><p className={cx('mt-2 text-4xl font-bold tracking-tight', col)}>{v}</p></Card>
        ))}
      </div>
      <Card className="mt-6 overflow-hidden">
        <div className="flex items-center justify-between p-5"><h3 className="font-semibold">Pesanan Terbaru</h3><button onClick={() => go('/seller/orders')} className="text-sm font-medium text-accent-dark">Lihat semua</button></div>
        <OrderTable list={orders.slice(0, 5)} />
      </Card>
    </Shell>
  )
}

export function MenuListPage() {
  const { menus, deleteMenu, go } = useStore()
  const [q, setQ] = useState('')
  const [del, setDel] = useState<Menu | null>(null)
  const list = menus.filter((m) => m.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <Shell title="Kelola Menu" active="/seller/menu" action={<Button small onClick={() => go('/seller/menu/new')}><Plus size={16} /> Tambah Menu</Button>}>
      <Card className="overflow-hidden">
        <div className="p-4">
          <div className="relative max-w-sm">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8e8e93]" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari menu" className="h-10 w-full rounded-xl bg-canvas pl-10 pr-3 text-sm outline-none focus:ring-4 focus:ring-accent/15" />
          </div>
        </div>
        {list.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead className="border-y border-line bg-canvas/50"><tr><Th>Gambar</Th><Th>Nama Makanan</Th><Th>Kategori</Th><Th>Harga</Th><Th>Stok / Status</Th><Th className="text-right">Aksi</Th></tr></thead>
              <tbody className="divide-y divide-line">
                {list.map((m) => (
                  <tr key={m.id}>
                    <Td><img src={m.image} alt="" className="size-12 rounded-xl object-cover" /></Td>
                    <Td className="font-semibold">{m.name}</Td><Td className="text-muted">{m.category}</Td><Td className="font-medium">{rp(m.price)}</Td>
                    <Td>
                      <span className={cx('rounded-full px-2.5 py-1 text-xs font-semibold', m.available ? 'bg-green-50 text-green-700' : 'bg-canvas text-muted')}>{m.available ? 'Tersedia' : 'Tidak Tersedia'}</span>
                      {m.available && <span className="ml-2 text-xs text-muted">Stok {m.stock}</span>}
                    </Td>
                    <Td className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button small variant="ghost" onClick={() => go('/seller/menu/' + m.id)}><Pencil size={14} /> Edit</Button>
                        <Button small variant="danger" onClick={() => setDel(m)}><Trash2 size={14} /> Hapus</Button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty icon={UtensilsCrossed} title="Menu tidak ditemukan" text="Belum ada menu yang cocok dengan pencarian Anda." action={<Button small onClick={() => go('/seller/menu/new')}>Tambah Menu</Button>} />}
      </Card>
      {del && (
        <div className="fixed inset-0 z-30 grid place-items-center bg-black/30 p-5" onClick={() => setDel(null)}>
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold">Hapus menu?</h3>
            <p className="mt-1 mb-5 text-sm text-muted">"{del.name}" akan dihapus permanen dari katalog.</p>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="ghost" onClick={() => setDel(null)}>Batal</Button>
              <Button className="!bg-red-600" onClick={() => { deleteMenu(del.id); setDel(null) }}>Hapus</Button>
            </div>
          </div>
        </div>
      )}
    </Shell>
  )
}

export function MenuFormPage({ id }: { id?: number }) {
  const { menus, saveMenu, go } = useStore()
  const existing = menus.find((m) => m.id === id)
  const [f, setF] = useState({
    name: existing?.name ?? '', category: existing?.category ?? CATEGORIES[0], price: existing ? String(existing.price) : '',
    description: existing?.description ?? '', available: existing?.available ?? true, image: existing?.image ?? '',
  })
  const [err, setErr] = useState<Record<string, string>>({})
  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const r = new FileReader()
    r.onload = () => setF((p) => ({ ...p, image: String(r.result) }))
    r.readAsDataURL(file)
  }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const n: Record<string, string> = {}
    if (!f.name.trim()) n.name = 'Nama makanan wajib diisi'
    if (!(+f.price > 0)) n.price = 'Harga harus lebih dari 0'
    if (f.description.trim().length < 10) n.description = 'Deskripsi minimal 10 karakter'
    if (!f.image) n.image = 'Gambar wajib diunggah'
    setErr(n)
    if (Object.keys(n).length) return
    saveMenu({ id: existing?.id ?? Date.now(), name: f.name.trim(), category: f.category, price: +f.price, description: f.description.trim(), image: f.image, available: f.available, stock: existing?.stock ?? 20 })
    go('/seller/menu')
  }
  const title = existing ? 'Edit Menu' : 'Tambah Menu'
  return (
    <Shell title={title} active="/seller/menu">
      <form onSubmit={submit} noValidate className="grid max-w-4xl items-start gap-6 md:grid-cols-[260px_1fr]">
        <Card className="p-5">
          <span className="mb-1.5 block text-sm font-medium text-muted">Gambar</span>
          <label className={cx('relative grid aspect-square cursor-pointer place-items-center overflow-hidden rounded-2xl border-2 border-dashed bg-canvas text-center text-muted transition hover:border-accent', err.image ? 'border-red-400' : 'border-line')}>
            {f.image ? <img src={f.image} alt="" className="size-full object-cover" /> : <span className="flex flex-col items-center gap-2 text-sm"><ImagePlus size={28} />Unggah gambar</span>}
            <input type="file" accept="image/*" className="hidden" onChange={onFile} />
          </label>
          {err.image && <span className="mt-1 block text-xs text-red-600">{err.image}</span>}
          {f.image && <p className="mt-2 text-center text-xs text-muted">Klik gambar untuk mengganti</p>}
        </Card>
        <Card className="space-y-4 p-6">
          <Field label="Nama makanan" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={err.name} placeholder="Contoh: Nasi Goreng Spesial" />
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-muted">Kategori</span>
              <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as Menu['category'] })} className="h-12 w-full rounded-xl border border-line bg-white px-3 outline-none focus:border-accent focus:ring-4 focus:ring-accent/15">
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <Field label="Harga (Rp)" type="number" min={0} value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} error={err.price} placeholder="25000" />
          </div>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-muted">Deskripsi</span>
            <textarea rows={4} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="Jelaskan menu secara singkat" className={cx('w-full rounded-xl border bg-white p-4 text-[15px] outline-none focus:border-accent focus:ring-4 focus:ring-accent/15', err.description ? 'border-red-400' : 'border-line')} />
            {err.description && <span className="mt-1 block text-xs text-red-600">{err.description}</span>}
          </label>
          <div>
            <span className="mb-1.5 block text-sm font-medium text-muted">Ketersediaan</span>
            <div className="inline-flex rounded-full bg-canvas p-1">
              {[true, false].map((v) => (
                <button type="button" key={String(v)} onClick={() => setF({ ...f, available: v })} className={cx('rounded-full px-5 py-2 text-sm font-semibold transition', f.available === v ? 'bg-white shadow-soft' : 'text-muted')}>{v ? 'Tersedia' : 'Tidak Tersedia'}</button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 border-t border-line pt-5">
            <Button type="button" variant="ghost" onClick={() => go('/seller/menu')}>Batal</Button>
            <Button type="submit">Simpan</Button>
          </div>
        </Card>
      </form>
    </Shell>
  )
}

export function OrdersAdminPage() {
  const { orders } = useStore()
  const [s, setS] = useState<'Semua' | OrderStatus>('Semua')
  const list = orders.filter((o) => s === 'Semua' || o.status === s)
  return (
    <Shell title="Kelola Pesanan" active="/seller/orders">
      <div className="mb-4 flex flex-wrap gap-2">
        {(['Semua', ...STATUSES] as const).map((x) => (
          <button key={x} onClick={() => setS(x)} className={cx('rounded-full px-4 py-2 text-sm font-medium', s === x ? 'bg-accent text-white' : 'bg-white shadow-soft')}>{x}</button>
        ))}
      </div>
      <Card className="overflow-hidden">
        {list.length ? <OrderTable list={list} /> : <Empty icon={ClipboardList} title="Tidak ada pesanan" text={`Belum ada pesanan dengan status "${s}".`} />}
      </Card>
    </Shell>
  )
}

export function OrderAdminDetailPage({ id }: { id: string }) {
  const { orders, setStatus, go } = useStore()
  const o = orders.find((x) => x.id === id)
  if (!o) return <Shell title="Detail Pesanan" active="/seller/orders"><Card><Empty icon={ClipboardList} title="Pesanan tidak ditemukan" text="Nomor pesanan tidak valid." action={<Button onClick={() => go('/seller/orders')}>Kembali</Button>} /></Card></Shell>
  return (
    <Shell title={`Pesanan ${o.id}`} active="/seller/orders" action={<Button small variant="ghost" onClick={() => go('/seller/orders')}>Kembali</Button>}>
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between"><h3 className="font-semibold">Daftar Pesanan</h3><StatusBadge status={o.status} /></div>
            <div className="divide-y divide-line">
              {o.items.map((i) => (
                <div key={i.menuId} className="flex items-center justify-between py-3 text-sm"><span className="font-medium">{i.name}</span><span className="text-muted">{i.qty} × {rp(i.price)} <b className="ml-3 text-ink">{rp(i.price * i.qty)}</b></span></div>
              ))}
            </div>
            <div className="flex justify-between border-t border-line pt-4 text-lg font-bold"><span>Total Pembayaran</span><span>{rp(orderTotal(o))}</span></div>
          </Card>
          <Card className="p-6">
            <h3 className="mb-4 font-semibold">Perbarui Status</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {STATUSES.map((s) => (
                <Button key={s} variant={o.status === s ? 'primary' : 'ghost'} small onClick={() => setStatus(o.id, s)}>{s}</Button>
              ))}
            </div>
          </Card>
        </div>
        <Card className="space-y-4 p-6 text-sm">
          <h3 className="font-semibold">Informasi Pelanggan</h3>
          {[['Nama', o.customer], ['Telepon', o.phone], ['Alamat pengiriman', o.address], ['Pembayaran', o.payment], ['Tanggal', o.date]].map(([k, v]) => (
            <div key={k}><p className="text-xs text-muted">{k}</p><p className="font-medium">{v}</p></div>
          ))}
        </Card>
      </div>
    </Shell>
  )
}
