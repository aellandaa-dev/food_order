export type Category = 'Nasi' | 'Mie' | 'Sate & Sup' | 'Minuman'
export type Menu = {
  id: number; name: string; category: Category; price: number
  description: string; image: string; available: boolean; stock: number
}
export type OrderStatus = 'Menunggu Konfirmasi' | 'Diproses' | 'Selesai' | 'Dibatalkan'
export const STATUSES: OrderStatus[] = ['Menunggu Konfirmasi', 'Diproses', 'Selesai', 'Dibatalkan']
export const CATEGORIES: Category[] = ['Nasi', 'Mie', 'Sate & Sup', 'Minuman']
export type OrderItem = { menuId: number; name: string; price: number; qty: number }
export type Order = {
  id: string; customer: string; phone: string; address: string; date: string
  payment: 'COD' | 'Transfer'; status: OrderStatus; items: OrderItem[]
}

export const rp = (n: number) => 'Rp ' + n.toLocaleString('id-ID')
export const orderTotal = (o: Order) => o.items.reduce((s, i) => s + i.price * i.qty, 0)

export const initialMenus: Menu[] = [
  { id: 1, name: 'Nasi Goreng Spesial', category: 'Nasi', price: 25000, image: '/food/nasi-goreng.jpg', available: true, stock: 24,
    description: 'Nasi goreng bumbu rempah dengan telur mata sapi, ayam suwir, acar, dan kerupuk. Porsi mengenyangkan.' },
  { id: 2, name: 'Ayam Geprek Sambal Bawang', category: 'Nasi', price: 22000, image: '/food/ayam-geprek.jpg', available: true, stock: 18,
    description: 'Ayam crispy digeprek dengan sambal bawang pedas segar, disajikan dengan nasi hangat dan lalapan.' },
  { id: 3, name: 'Mie Goreng Jawa', category: 'Mie', price: 20000, image: '/food/mie-goreng.jpg', available: true, stock: 15,
    description: 'Mie goreng ala Jawa dengan kecap manis, sayuran segar, dan telur. Gurih dan sedikit manis.' },
  { id: 4, name: 'Bakso Urat Jumbo', category: 'Sate & Sup', price: 24000, image: '/food/bakso.jpg', available: true, stock: 12,
    description: 'Bakso urat besar dengan kuah kaldu sapi bening, mie, tahu, dan bawang goreng.' },
  { id: 5, name: 'Sate Ayam Madura', category: 'Sate & Sup', price: 28000, image: '/food/sate-ayam.jpg', available: true, stock: 10,
    description: '10 tusuk sate ayam bakar dengan bumbu kacang khas Madura, lontong, dan acar.' },
  { id: 6, name: 'Es Teh Manis', category: 'Minuman', price: 6000, image: '/food/es-teh.jpg', available: true, stock: 50,
    description: 'Teh melati diseduh segar, disajikan dingin dengan es batu dan gula secukupnya.' },
  { id: 7, name: 'Mie Ayam Bakso', category: 'Mie', price: 21000, image: '/food/bakso.jpg', available: false, stock: 0,
    description: 'Mie kenyal dengan topping ayam kecap dan dua butir bakso, kuah kaldu terpisah.' },
]

const it = (id: number, qty: number): OrderItem => {
  const m = initialMenus.find((x) => x.id === id)!
  return { menuId: id, name: m.name, price: m.price, qty }
}
export const initialOrders: Order[] = [
  { id: 'ORD-1048', customer: 'Rina Maharani', phone: '0812-3456-7890', address: 'Jl. Melati No. 12, Kebayoran Baru, Jakarta Selatan', date: '2025-11-28 12:15', payment: 'COD', status: 'Menunggu Konfirmasi', items: [it(2, 2), it(6, 2)] },
  { id: 'ORD-1047', customer: 'Budi Santoso', phone: '0857-1122-3344', address: 'Perumahan Griya Asri Blok C5, Depok', date: '2025-11-28 11:40', payment: 'Transfer', status: 'Diproses', items: [it(1, 1), it(5, 1), it(6, 2)] },
  { id: 'ORD-1046', customer: 'Siti Aisyah', phone: '0821-9988-7766', address: 'Jl. Kenanga No. 7, Tebet, Jakarta Selatan', date: '2025-11-27 19:05', payment: 'COD', status: 'Selesai', items: [it(4, 2)] },
  { id: 'ORD-1045', customer: 'Dimas Pratama', phone: '0813-5566-7788', address: 'Apartemen Cempaka Lt. 8 No. 805, Jakarta Pusat', date: '2025-11-27 13:22', payment: 'Transfer', status: 'Selesai', items: [it(3, 1), it(6, 1)] },
  { id: 'ORD-1044', customer: 'Rina Maharani', phone: '0812-3456-7890', address: 'Jl. Melati No. 12, Kebayoran Baru, Jakarta Selatan', date: '2025-11-25 18:30', payment: 'COD', status: 'Dibatalkan', items: [it(5, 1)] },
  { id: 'ORD-1043', customer: 'Rina Maharani', phone: '0812-3456-7890', address: 'Jl. Melati No. 12, Kebayoran Baru, Jakarta Selatan', date: '2025-11-22 12:05', payment: 'Transfer', status: 'Selesai', items: [it(1, 2), it(6, 2)] },
]
