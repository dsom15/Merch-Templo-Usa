export const LINEAS = [
  { id: 'accesorios', nombre: 'Accesorios', tallas: ['Única'] },
  { id: 'busos', nombre: 'Busos', tallas: ['S', 'M', 'L', 'XL'] },
  { id: 'camisetas', nombre: 'Camisetas', tallas: ['S', 'M', 'L', 'XL'] },
  { id: 'gorras', nombre: 'Gorras', tallas: ['Única'] },
  { id: 'relojes', nombre: 'Relojes originales', tallas: ['Única'] },
  { id: 'tenis-nike', nombre: 'Tenis Nike', tallas: ['40', '41', '42', '43', '44'] },
  { id: 'zapatos-dama', nombre: 'Zapatos dama', tallas: ['35', '36', '37', '38', '39'] },
  { id: 'zapatos-hombre', nombre: 'Zapatos hombre', tallas: ['40', '41', '42', '43', '44'] },
]

const porId = new Map(LINEAS.map((linea) => [linea.id, linea]))

export function nombreLinea(id) {
  return porId.get(id)?.nombre || 'Sin línea'
}

export function tallasDeLinea(id) {
  return porId.get(id)?.tallas || ['Única']
}

export function fotosDe(producto) {
  if (Array.isArray(producto?.imagenes) && producto.imagenes.length) return producto.imagenes.filter(Boolean)
  return producto?.imagen ? [producto.imagen] : []
}
