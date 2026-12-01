import { useEffect, useState } from 'react'

const frases = ['ESTO ESTA PEGANDO', 'ESTO SI / ESTO NO', 'SABES QUE PONERTE', 'SABES QUE VENDER']
const largo = 18

export default function Tablero() {
  const [indice, setIndice] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setIndice((actual) => (actual + 1) % frases.length)
    }, 2600)
    return () => clearInterval(id)
  }, [])

  const linea = frases[indice].padEnd(largo).slice(0, largo)

  return (
    <div className="tablero" aria-live="polite" aria-label={frases[indice]}>
      <p className="mono text-concrete">Lo que se dice en Templo USA</p>
      <div className="flaps">
        {linea.split('').map((letra, posicion) => (
          <span key={`${indice}-${posicion}`} className="flap">
            {letra === ' ' ? '' : letra}
          </span>
        ))}
      </div>
    </div>
  )
}
