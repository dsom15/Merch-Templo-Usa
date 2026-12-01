import { useEffect } from 'react'

const preguntas = [
  {
    pregunta: '¿Cómo compro?',
    respuesta: 'Eliges el par, la talla y escribes por WhatsApp. Ahí se confirma si está, el precio y el envío.',
  },
  {
    pregunta: '¿Qué diferencia hay entre Originales y Sneakers?',
    respuesta:
      'Originales pasan legit check y llegan con procedencia. Sneakers son para vestir todos los días, la silueta que se está usando ahora.',
  },
  {
    pregunta: '¿Hacen envíos?',
    respuesta: 'Sí, a toda Colombia. El costo y el tiempo se confirman por WhatsApp según la ciudad.',
  },
  {
    pregunta: '¿Puedo encargar una referencia que no está?',
    respuesta: 'Sí. Cualquier referencia y talla, en 8 a 14 días hábiles, con abono del 50%.',
  },
  {
    pregunta: '¿Qué pasa si la talla no me queda?',
    respuesta: 'Te lo decimos antes de cerrar. El criterio incluye decir esto no.',
  },
]

export default function Preguntas() {
  useEffect(() => {
    document.title = 'Preguntas — Templo USA'
  }, [])

  return (
    <section className="banda banda-oscura">
      <div className="interior max-w-4xl">
        <div className="codigo mono">
          <span>
            <b>USA—FAQ</b>
          </span>
          <span>Antes de escribir</span>
        </div>
        <h1 className="x text-[clamp(48px,8vw,120px)]">Preguntas</h1>
        <div className="mt-10 border-t-2 border-paper">
          {preguntas.map((item) => (
            <article key={item.pregunta} className="border-b border-line py-6">
              <h2 className="x text-3xl">{item.pregunta}</h2>
              <p className="mt-3 text-concrete">{item.respuesta}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
