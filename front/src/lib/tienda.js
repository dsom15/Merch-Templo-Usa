export const TELEFONO = '+57 301 6655055'
export const ENLACE_WHATSAPP = 'http://wa.link/8ff1ax/'

export function enlaceWhatsApp() {
  return ENLACE_WHATSAPP
}

export function enlacePedido(texto) {
  const mensaje = String(texto || '').trim()
  if (!mensaje.includes('\n1. ')) return ''
  return `https://wa.me/573016655055?text=${encodeURIComponent(mensaje)}`
}

export function mensajePedido(items) {
  const lineas = items.map((item, indice) => {
    const precio = item.precio ? formatoPrecio(item.precio) : 'por confirmar'
    const datos = [item.colorway, item.talla ? `talla ${item.talla}` : '', `${precio} x ${item.cantidad}`].filter(Boolean)
    return `${indice + 1}. ${item.nombre}${item.marca ? ` (${item.marca})` : ''} — ${datos.join(' — ')}`
  })
  const total = items.reduce((suma, item) => suma + (item.precio ? item.precio * item.cantidad : 0), 0)
  const faltaPrecio = items.some((item) => !item.precio)
  const cierre = total
    ? `${faltaPrecio ? 'Total de lo que tiene precio' : 'Total'}: ${formatoPrecio(total)}`
    : 'Total por confirmar'
  return `Hola, Templo USA. Quiero hacer este pedido:\n\n${lineas.join('\n')}\n\n${cierre}`
}

export function formatoPrecio(valor) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(valor)
}

export function porcentajeDescuento(precio, precioAntes) {
  if (!precioAntes || precioAntes <= precio) return null
  return Math.round((1 - precio / precioAntes) * 100)
}
