import { useCallback, useMemo, useState } from 'react'
import { CartProvider } from './cart/CartProvider.jsx'
import { useCart } from './cart/useCart.js'
import { CartDrawer } from './components/CartDrawer.jsx'
import { CatalogSection } from './components/CatalogSection.jsx'
import { CheckoutSheet } from './components/CheckoutSheet.jsx'
import { Footer } from './components/Footer.jsx'
import { Header } from './components/Header.jsx'
import { Hero } from './components/Hero.jsx'
import { HowToBuy } from './components/HowToBuy.jsx'
import { OfflineBanner } from './components/OfflineBanner.jsx'
import { ProductModal } from './components/ProductModal.jsx'
import { ShippingSection } from './components/ShippingSection.jsx'
import { SkipLink } from './components/SkipLink.jsx'
import { ToastProvider } from './components/Toast.jsx'
import { useCatalog } from './hooks/useCatalog.js'

function Storefront({ catalog }) {
  const cart = useCart()
  const [selectedId, setSelectedId] = useState(null)

  const selected = useMemo(
    () => catalog.products.find((product) => product.id === selectedId) ?? null,
    [catalog.products, selectedId],
  )

  const openProduct = useCallback((product) => setSelectedId(product.id), [])
  const closeProduct = useCallback(() => setSelectedId(null), [])

  return (
    <>
      <SkipLink />
      <OfflineBanner />
      <Header
        cartCount={cart.count}
        onOpenCart={cart.open}
        lastUpdated={catalog.lastUpdated}
      />

      <main id="contenido">
        <Hero products={catalog.products} lastUpdated={catalog.lastUpdated} />
        <CatalogSection
          products={catalog.products}
          status={catalog.status}
          lastUpdated={catalog.lastUpdated}
          onOpen={openProduct}
          onAdd={cart.add}
        />
        <HowToBuy />
        <ShippingSection />
      </main>

      <Footer />

      <ProductModal key={selected?.id ?? 'none'} product={selected} onClose={closeProduct} />
      <CartDrawer />
      <CheckoutSheet />
    </>
  )
}

export default function App() {
  const catalog = useCatalog()

  return (
    <ToastProvider>
      <CartProvider products={catalog.products}>
        <Storefront catalog={catalog} />
      </CartProvider>
    </ToastProvider>
  )
}
