-- Catálogo de demo (mismos datos que src/data/products.json)
-- Aplicar con: npx wrangler d1 execute zeit-catalogo --local --file=db/seed.sql

INSERT OR REPLACE INTO products
  (id, slug, name, category, price, currency, stock, sku, tag, description, placeholder, sort_order)
VALUES
  ('cinto', 'cinto-de-cuero-trenzado', 'Cinto de cuero trenzado', 'accesorios', 18500, 'ARS', 4, 'ZE-ACC-01', 'nuevo',
   'Cuero trenzado a mano con hebilla de metal mate. Cintura 80 a 100 cm, regulable. El detalle que ordena cualquier outfit.', 1, 10),
  ('cartera', 'cartera-baguette-de-cuero', 'Cartera baguette de cuero', 'accesorios', 42900, 'ARS', 2, 'ZE-ACC-02', NULL,
   'Formato baguette, cuero vacuno con textura, cierre interno y correa corta para llevar al hombro. Entra lo esencial y sobra estilo.', 1, 20),
  ('lentes', 'lentes-ovaladas-tinta', 'Lentes ovaladas tinta', 'accesorios', 26400, 'ARS', 0, 'ZE-ACC-03', NULL,
   'Armazón liviano color tinta con lente negra categoría 3. Protección UV400 y estuche rígido incluido.', 1, 30),
  ('aros', 'aros-escultura-plata', 'Aros escultura plata', 'accesorios', 9800, 'ARS', 7, 'ZE-ACC-04', 'nuevo',
   'Par de aros de acero quirúrgico bañado en plata, con forma irregular hecha a mano. Livianos, no se oxidan, no se pegan al teléfono.', 1, 40),
  ('gorro', 'gorro-de-lana-crema', 'Gorro de lana crema', 'accesorios', 12500, 'ARS', 3, 'ZE-ACC-05', NULL,
   'Tejido acanalado en lana merino, puño doble y calce medio. Tono crema que combina con absolutamente todo.', 1, 50),
  ('remera', 'remera-oversize-marfil', 'Remera oversize marfil', 'ropa', 24900, 'ARS', 6, 'ZE-ROP-01', 'nuevo',
   'Algodón peinado 24/1, calce oversize y costura reforzada en cuello. Color marfil, ese blanco que no es blanco.', 1, 60),
  ('camisa', 'camisa-de-lino-negra', 'Camisa de lino negra', 'ropa', 39900, 'ARS', 1, 'ZE-ROP-02', NULL,
   'Lino con mezcla de viscosa, caída fluida y botones de nácar. Un talle M, holgada. Se usa suelta o anudada.', 1, 70),
  ('buzo', 'buzo-franela-topo', 'Buzo franela topo', 'ropa', 34500, 'ARS', 5, 'ZE-ROP-03', NULL,
   'Franela de algodón frisado por dentro, capucha forrada y bolsillo canguro. Gris topo, talle unisex.', 1, 80),
  ('panuelo', 'panuelo-de-seda-archive', 'Pañuelo de seda archive', 'accesorios', 15900, 'ARS', 2, 'ZE-ACC-06', NULL,
   'Seda liviana 90x90 cm con estampa original. Al cuello, en el pelo o atado a la cartera: tres accesorios en uno.', 1, 90),
  ('falda', 'falda-midi-satinada', 'Falda midi satinada', 'ropa', 37500, 'ARS', 0, 'ZE-ROP-04', NULL,
   'Satén con caída pesada, cintura elástica interna y largo midi. Talle S. Ideal de día con zapatillas y de noche con sandalias.', 1, 100);

-- Cambiar stock puntual (la dueña puede hacer esto desde la consola de D1 o con npx wrangler):
-- UPDATE products SET stock = 5, updated_at = datetime('now') WHERE id = 'cinto';
