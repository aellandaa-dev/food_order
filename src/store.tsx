import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { initialMenus, initialOrders, orderTotal, type Menu, type Order, type OrderStatus } from './data'

export type User = { name: string; email: string; role: 'customer' | 'seller' }

type Store = {
  path: string; go: (p: string) => void
  user: User | null; login: (u: User) => void; logout: () => void
  menus: Menu[]; saveMenu: (m: Menu) => void; deleteMenu: (id: number) => void
  cart: Record<number, number>; addToCart: (id: number, q: number) => void; setQty: (id: number, q: number) => void
  orders: Order[]; placeOrder: (o: Omit<Order, 'id' | 'date' | 'status' | 'items'>) => string
  setStatus: (id: string, s: OrderStatus) => void
}
const Ctx = createContext<Store>(null!)
export const useStore = () => useContext(Ctx)
export { orderTotal }

export function StoreProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(() => location.hash.slice(1) || '/login')
  useEffect(() => {
    const h = () => { setPath(location.hash.slice(1) || '/login'); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', h)
    return () => window.removeEventListener('hashchange', h)
  }, [])
  const go = (p: string) => { location.hash = p }

  const [user, setUser] = useState<User | null>(null)
  const [menus, setMenus] = useState(initialMenus)
  const [cart, setCart] = useState<Record<number, number>>({})
  const [orders, setOrders] = useState(initialOrders)

  const value: Store = {
    path, go, user,
    login: setUser,
    logout: () => { setUser(null); setCart({}) },
    menus,
    saveMenu: (m) => setMenus((l) => l.some((x) => x.id === m.id) ? l.map((x) => (x.id === m.id ? m : x)) : [...l, m]),
    deleteMenu: (id) => setMenus((l) => l.filter((x) => x.id !== id)),
    cart,
    addToCart: (id, q) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + q })),
    setQty: (id, q) => setCart((c) => { const n = { ...c }; if (q <= 0) delete n[id]; else n[id] = q; return n }),
    orders,
    placeOrder: (o) => {
      const id = 'ORD-' + (1049 + orders.length - 6)
      const d = new Date()
      const date = `${d.toISOString().slice(0, 10)} ${d.toTimeString().slice(0, 5)}`
      const items = Object.entries(cart).map(([mid, qty]) => {
        const m = menus.find((x) => x.id === +mid)!
        return { menuId: m.id, name: m.name, price: m.price, qty }
      })
      setOrders((l) => [{ ...o, id, date, status: 'Menunggu Konfirmasi', items }, ...l])
      setCart({})
      return id
    },
    setStatus: (id, s) => setOrders((l) => l.map((o) => (o.id === id ? { ...o, status: s } : o))),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
