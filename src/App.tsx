import { useEffect } from 'react'
import { StoreProvider, useStore } from './store'
import { AuthPage } from './auth'
import { CartPage, CatalogPage, CheckoutPage, DetailPage, HomePage, OrderDetailPage, OrdersPage, ProfilePage } from './customer'
import { DashboardPage, MenuFormPage, MenuListPage, OrderAdminDetailPage, OrdersAdminPage } from './seller'

function Router() {
  const { path, user, go } = useStore()
  const p = path.split('?')[0]
  const isSeller = p.startsWith('/seller')
  const isAuth = p === '/login' || p === '/register' || p === '/seller/login'

  const redirect = !isAuth && !user ? (isSeller ? '/seller/login' : '/login')
    : user && !isAuth && isSeller && user.role !== 'seller' ? '/home'
    : user && !isAuth && !isSeller && user.role === 'seller' ? '/seller'
    : null
  useEffect(() => { if (redirect) go(redirect) }, [redirect])
  if (redirect) return null

  const seg = p.split('/').filter(Boolean)
  switch (true) {
    case p === '/login': return <AuthPage mode="login" />
    case p === '/register': return <AuthPage mode="register" />
    case p === '/seller/login': return <AuthPage mode="login" seller />
    case p === '/home': return <HomePage />
    case p === '/catalog': return <CatalogPage key={path} />
    case seg[0] === 'menu': return <DetailPage key={p} id={+seg[1]} />
    case p === '/cart': return <CartPage />
    case p === '/checkout': return <CheckoutPage />
    case p === '/orders': return <OrdersPage />
    case seg[0] === 'orders': return <OrderDetailPage id={seg[1]} />
    case p === '/profile': return <ProfilePage />
    case p === '/seller': return <DashboardPage />
    case p === '/seller/menu': return <MenuListPage />
    case p === '/seller/menu/new': return <MenuFormPage key="new" />
    case seg[1] === 'menu': return <MenuFormPage key={p} id={+seg[2]} />
    case p === '/seller/orders': return <OrdersAdminPage />
    case seg[1] === 'orders': return <OrderAdminDetailPage id={seg[2]} />
    default: return <HomePage />
  }
}

export default function App() {
  return <StoreProvider><Router /></StoreProvider>
}
