import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const colores = [
  { valor: '#000000', nombre: 'Negro' },
  { valor: '#dc2626', nombre: 'Rojo' },
  { valor: '#2563eb', nombre: 'Azul' },
  { valor: '#16a34a', nombre: 'Verde' },
]

function guardarDibujo(canvas, claveGuardado) {
  try {
    localStorage.setItem(claveGuardado, canvas.toDataURL('image/png'))
  } catch (error) {
    console.warn('No se pudo guardar el pizarrón:', error)
  }
}

function Pizarron({
  abierto,
  onCerrar,
  slideId,
  contenedorOverlay,
  posicionHerramientas = 'derecha',
}) {
  const canvasRef = useRef(null)
  const dibujandoRef = useRef(false)
  const ultimoPuntoRef = useRef(null)
  const [color, setColor] = useState('#000000')
  const [grosor, setGrosor] = useState(4)
  const [borrador, setBorrador] = useState(false)
  const claveGuardado = `pizarron-${slideId || 'general'}`

  useEffect(() => {
    if (!abierto) return undefined

    const canvas = canvasRef.current
    const contenedor = canvas?.parentElement
    if (!canvas || !contenedor) return undefined

    let dibujoCargado = false
    let cargaCancelada = false
    const contexto = canvas.getContext('2d')

    const ajustarTamano = (conservarDibujo) => {
      const rect = contenedor.getBoundingClientRect()
      const ancho = Math.max(1, Math.round(rect.width))
      const alto = Math.max(1, Math.round(rect.height))
      if (canvas.width === ancho && canvas.height === alto) return

      let copia
      if (conservarDibujo && dibujoCargado && canvas.width && canvas.height) {
        copia = document.createElement('canvas')
        copia.width = canvas.width
        copia.height = canvas.height
        copia.getContext('2d').drawImage(canvas, 0, 0)
      }

      canvas.width = ancho
      canvas.height = alto
      if (copia) {
        contexto.drawImage(copia, 0, 0, ancho, alto)
        guardarDibujo(canvas, claveGuardado)
      }
    }

    ajustarTamano(false)
    contexto.clearRect(0, 0, canvas.width, canvas.height)

    let dibujoGuardado
    try {
      dibujoGuardado = localStorage.getItem(claveGuardado)
    } catch (error) {
      console.warn('No se pudo cargar el pizarrón:', error)
    }

    if (dibujoGuardado) {
      const imagen = new Image()
      imagen.onload = () => {
        if (cargaCancelada || canvasRef.current !== canvas) return
        contexto.drawImage(imagen, 0, 0, canvas.width, canvas.height)
        dibujoCargado = true
      }
      imagen.onerror = () => {
        console.warn('No se pudo restaurar el dibujo guardado del pizarrón.')
      }
      imagen.src = dibujoGuardado
    } else {
      dibujoCargado = true
    }

    const observador = new ResizeObserver(() => ajustarTamano(true))
    observador.observe(contenedor)

    return () => {
      cargaCancelada = true
      observador.disconnect()
    }
  }, [abierto, claveGuardado])

  useEffect(() => {
    if (!abierto) return undefined
    const manejar = (evento) => {
      if (evento.key === 'Escape') onCerrar()
    }
    window.addEventListener('keydown', manejar)
    return () => window.removeEventListener('keydown', manejar)
  }, [abierto, onCerrar])

  const obtenerPunto = (evento, canvas) => {
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((evento.clientX - rect.left) / rect.width) * canvas.width,
      y: ((evento.clientY - rect.top) / rect.height) * canvas.height,
    }
  }

  const prepararTrazo = (contexto) => {
    contexto.globalCompositeOperation = borrador ? 'destination-out' : 'source-over'
    contexto.strokeStyle = color
    contexto.lineWidth = borrador ? grosor * 6 : grosor
    contexto.lineCap = 'round'
    contexto.lineJoin = 'round'
  }

  const empezarDibujo = (evento) => {
    if (evento.button !== 0) return
    evento.preventDefault()
    const canvas = evento.currentTarget
    canvas.setPointerCapture(evento.pointerId)
    const punto = obtenerPunto(evento, canvas)
    const contexto = canvas.getContext('2d')
    prepararTrazo(contexto)
    contexto.beginPath()
    contexto.moveTo(punto.x, punto.y)
    contexto.lineTo(punto.x, punto.y)
    contexto.stroke()
    dibujandoRef.current = true
    ultimoPuntoRef.current = punto
  }

  const dibujar = (evento) => {
    if (!dibujandoRef.current) return
    evento.preventDefault()
    const canvas = evento.currentTarget
    const punto = obtenerPunto(evento, canvas)
    const contexto = canvas.getContext('2d')
    prepararTrazo(contexto)
    contexto.beginPath()
    contexto.moveTo(ultimoPuntoRef.current.x, ultimoPuntoRef.current.y)
    contexto.lineTo(punto.x, punto.y)
    contexto.stroke()
    ultimoPuntoRef.current = punto
  }

  const terminarDibujo = (evento) => {
    if (!dibujandoRef.current) return
    dibujandoRef.current = false
    ultimoPuntoRef.current = null
    const canvas = canvasRef.current
    canvas.getContext('2d').globalCompositeOperation = 'source-over'
    guardarDibujo(canvas, claveGuardado)
    if (canvas.hasPointerCapture(evento.pointerId)) {
      canvas.releasePointerCapture(evento.pointerId)
    }
  }

  const limpiar = () => {
    const canvas = canvasRef.current
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height)
    localStorage.removeItem(claveGuardado)
  }

  const clasesPosicion = posicionHerramientas === 'izquierda'
    ? 'right-0 bottom-full mb-1 sm:bottom-auto sm:right-full sm:top-1/2 sm:mr-2 sm:-translate-y-1/2'
    : 'left-0 bottom-full mb-1 sm:bottom-auto sm:left-full sm:top-1/2 sm:ml-2 sm:-translate-y-1/2'

  const capaDibujo = abierto && contenedorOverlay
    ? createPortal(
      <div className="pointer-events-none absolute inset-0 z-30">
        <canvas
          ref={canvasRef}
          aria-label="Pizarra transparente para escribir sobre la diapositiva"
          className={`pointer-events-auto absolute inset-0 h-full w-full touch-none ${
            borrador ? 'cursor-cell' : 'cursor-crosshair'
          }`}
          onPointerDown={empezarDibujo}
          onPointerMove={dibujar}
          onPointerUp={terminarDibujo}
          onPointerCancel={terminarDibujo}
        />
      </div>,
      contenedorOverlay
    )
    : null

  return (
    <>
      {abierto && (
        <div
          role="toolbar"
          aria-label="Herramientas de la pizarra"
          className={`absolute z-50 flex h-8 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-300 bg-white/95 p-0.5 shadow-sm dark:border-white/15 dark:bg-slate-800 ${clasesPosicion}`}
        >
          <div className={`flex items-center gap-0.5 ${borrador ? 'opacity-40' : ''}`}>
            {colores.map((opcion) => (
              <button
                key={opcion.valor}
                type="button"
                onClick={() => setColor(opcion.valor)}
                disabled={borrador}
                aria-label={`Color ${opcion.nombre}`}
                aria-pressed={color === opcion.valor && !borrador}
                className={`h-5 w-5 rounded-full border-2 transition-transform disabled:cursor-not-allowed ${
                  color === opcion.valor && !borrador
                    ? 'border-blue-600 scale-110'
                    : 'border-slate-300 hover:scale-105'
                }`}
                style={{ backgroundColor: opcion.valor }}
                title={opcion.nombre}
              />
            ))}
          </div>

          <div className="flex items-center gap-0.5 border-l border-slate-200 pl-0.5 dark:border-white/10">
            {[2, 4, 8].map((valor) => (
              <button
                key={valor}
                type="button"
                onClick={() => setGrosor(valor)}
                aria-label={`Grosor ${valor}`}
                aria-pressed={grosor === valor}
                className={`flex h-5 w-5 items-center justify-center rounded ${
                  grosor === valor
                    ? 'bg-blue-100 dark:bg-blue-400/20'
                    : 'hover:bg-slate-100 dark:hover:bg-white/10'
                }`}
                title={`Grosor ${valor}`}
              >
                <span
                  className="rounded-full bg-slate-700 dark:bg-slate-200"
                  style={{ width: `${Math.min(valor + 2, 9)}px`, height: `${Math.min(valor + 2, 9)}px` }}
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setBorrador((activo) => !activo)}
            aria-label={borrador ? 'Desactivar borrador' : 'Activar borrador'}
            aria-pressed={borrador}
            className={`flex h-6 w-6 items-center justify-center rounded-md border transition-colors ${
              borrador
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10'
            }`}
            title={borrador ? 'Desactivar borrador' : 'Borrador'}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3 17 6-6 7 7-6 6H3z" />
              <path d="m14 6 4-4 6 6-4 4" />
              <path d="m9 11 5 5M3 22h18" />
            </svg>
          </button>

          <button
            type="button"
            onClick={limpiar}
            aria-label="Limpiar pizarra de esta diapositiva"
            className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-red-50 hover:text-red-600 dark:border-white/10 dark:text-slate-200 dark:hover:bg-red-400/10 dark:hover:text-red-300"
            title="Limpiar esta diapositiva"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
            </svg>
          </button>
        </div>
      )}
      {capaDibujo}
    </>
  )
}

export default Pizarron
