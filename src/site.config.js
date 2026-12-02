/**
 * Configuración del negocio.
 * Este es el único archivo que hay que tocar para cambiar datos de contacto,
 * número de WhatsApp, redes o textos de envío.
 */
export const site = {
  brand: {
    name: 'zeit.exe',
    wordmark: 'zeit',
    suffix: '.exe',
    claim: 'Accesorios para elevar outfits',
    intro:
      'Accesorios y algo de ropa elegidos uno por uno. Si está en la web, está disponible: el catálogo se actualiza solo y no vas a encontrar stock fantasma.',
  },

  catalog: {
    /** 'mock' usa products.json local y simula actualizaciones de stock. 'api' usa /api/products. */
    source: import.meta.env.VITE_CATALOG_SOURCE ?? 'mock',
    endpoint: '/api/products',
    pollInterval: 30_000,
    mockInterval: 45_000,
    lowStockThreshold: 3,
    showSoldOutByDefault: false,
  },

  whatsapp: {
    number: '5493515999008',
    label: '+54 9 351 599-9008',
  },

  instagram: {
    handle: 'zeit.exe',
    url: 'https://www.instagram.com/zeit.exe',
    /** Abre el DM con la cuenta desde cualquier dispositivo. */
    dm: 'https://ig.me/m/zeit.exe',
    /** Hilo directo provisto por el negocio (solo funciona con la sesión de la dueña). */
    dmThread: 'https://www.instagram.com/direct/t/18056394449501805/',
  },

  location: {
    city: 'General Alvear',
    province: 'Mendoza',
    country: 'Argentina',
    label: 'Mendoza · General Alvear',
  },

  shipping: {
    headline: 'Envíos a todo el país',
    note: 'El costo de envío se coordina por mensaje según tu zona. Retiro sin costo en General Alvear.',
    promises: [
      { title: 'Envíos a todo el país', body: 'Despachamos por correo con seguimiento. También llega a tu puerta en General Alvear.' },
      { title: 'Stock real', body: 'El catálogo se actualiza solo. Lo que ves disponible, está disponible.' },
      { title: 'Atención directa', body: 'Te responde la dueña por WhatsApp o Instagram, sin bots ni formularios eternos.' },
    ],
  },

  hours: 'Lun a Sáb · 10 a 20 h',
  currency: 'ARS',
  locale: 'es-AR',

  categories: [
    { id: 'todos', label: 'Todo' },
    { id: 'accesorios', label: 'Accesorios' },
    { id: 'ropa', label: 'Ropa' },
  ],

  deliveryOptions: [
    { id: 'envio', label: 'Envío a domicilio' },
    { id: 'retiro', label: 'Retiro en General Alvear' },
  ],
}
