import { useState, useEffect } from 'react'
import SlideContenido from './SlideContenido'
import SlidePregunta from './SlidePregunta'
import SlideActividad from './SlideActividad'
import SlidePractica from './SlidePractica'
import SlideEjemplo from './SlideEjemplo'
import Pizarron from './Pizarron'
import { usePantallaCompleta } from '../hooks/usePantallaCompleta'
import Calculadora from './Calculadora'

function Slideshow({ clase, onSalir }) {
  usePantallaCompleta()

  const [indice, setIndice] = useState(0)
  const [pizarronAbierto, setPizarronAbierto] = useState(false)
  const [calculadoraAbierta, setCalculadoraAbierta] = useState(false)
  const [contenedorOverlay, setContenedorOverlay] = useState(null)
  const total = clase.slides.length
  const slide = clase.slides[indice]

  const siguiente = () => {
    if (indice < total - 1) setIndice(indice + 1)
  }
  const anterior = () => {
    if (indice > 0) setIndice(indice - 1)
  }

  useEffect(() => {
    const manejar = (e) => {
      if (pizarronAbierto) return
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select, button, [contenteditable="true"]')) return
      if (e.key === 'ArrowRight') siguiente()
      if (e.key === 'ArrowLeft') anterior()
    }
    window.addEventListener('keydown', manejar)
    return () => window.removeEventListener('keydown', manejar)
  }, [indice, pizarronAbierto])

  const renderizarSlide = () => {
    switch (slide.tipo) {
      case 'contenido':
        return <SlideContenido key={indice} slide={slide} />
      case 'pregunta':
        return <SlidePregunta key={indice} slide={slide} />
      case 'actividad':
        return <SlideActividad key={indice} slide={slide} />
      case 'practica':
        return <SlidePractica key={indice} slide={slide} />
      case 'ejemplo':
        return <SlideEjemplo key={indice} slide={slide} />
      default:
        return <p className="text-red-500">Tipo de slide desconocido: {slide.tipo}</p>
    }
  }

  return (
    <div className="relative h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white flex flex-col overflow-hidden transition-colors">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-300/30 dark:from-blue-900/20 via-slate-50 dark:via-slate-900 to-slate-50 dark:to-slate-900" />

      <div className="relative flex flex-col flex-1 min-h-0">
        {/* Header compacto */}
        <header className="shrink-0 px-4 py-1 border-b border-slate-300 dark:border-white/10 flex items-center justify-between">
          <button
            onClick={onSalir}
            className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-sm font-medium transition-colors"
          >
            ← Salir
          </button>
          <div className="text-sm text-slate-700 dark:text-slate-200 font-medium">
            {indice + 1} / {total}
          </div>
        </header>

        {/* Barra de progreso */}
        <div className="shrink-0 h-0.5 bg-slate-200 dark:bg-white/5">
          <div
            className="h-full bg-blue-500 transition-all duration-300"
            style={{ width: `${((indice + 1) / total) * 100}%` }}
          />
        </div>

        {/* Contenido con scroll interno y capa de dibujo */}
        <div ref={setContenedorOverlay} className="relative flex-1 min-h-0">
          <main className="absolute inset-0 overflow-y-auto px-6 py-4 flex items-start justify-center">
            <div className="w-full max-w-3xl">
              {renderizarSlide()}
            </div>
          </main>
        </div>

        {/* Footer compacto */}
        <footer className="shrink-0 px-4 py-1 border-t border-slate-300 dark:border-white/10 flex items-center justify-between bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur-sm">
          <div className="relative z-40 flex items-center gap-2">
            <button
              onClick={anterior}
              disabled={indice === 0}
              className="px-3 py-1.5 rounded-md bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-300 dark:border-transparent disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-xs font-medium"
            >
              ← Anterior
            </button>
            <button
              type="button"
              onClick={() => setCalculadoraAbierta((abierta) => !abierta)}
              className={`flex h-8 w-8 items-center justify-center rounded-md border transition-all duration-200 ease-out ${
                calculadoraAbierta
                  ? 'border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-500/30 animacion-activacion-boton'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
              }`}
              aria-label={calculadoraAbierta ? 'Cerrar calculadora' : 'Abrir calculadora'}
              aria-pressed={calculadoraAbierta}
              title="Calculadora"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="2" width="16" height="20" rx="2" />
                <path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
              </svg>
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setPizarronAbierto((abierto) => !abierto)}
                className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                  pizarronAbierto
                    ? 'border-blue-600 bg-blue-600 text-white animacion-activacion-boton'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
                }`}
                aria-label={pizarronAbierto ? 'Desactivar pizarra' : 'Activar pizarra'}
                aria-pressed={pizarronAbierto}
                title={pizarronAbierto ? 'Desactivar pizarra' : 'Activar pizarra'}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="13" rx="1.5" />
                  <path d="M7 21h10M12 17v4M7 8h10" />
                </svg>
              </button>
              <Pizarron
                abierto={pizarronAbierto}
                onCerrar={() => setPizarronAbierto(false)}
                slideId={`${clase.titulo}-${indice}`}
                contenedorOverlay={contenedorOverlay}
              />
            </div>
            {calculadoraAbierta && (
              <Calculadora onCerrar={() => setCalculadoraAbierta(false)} />
            )}
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 hidden md:block">
            Usa las flechas ← → del teclado
          </span>
          <button
            onClick={siguiente}
            disabled={indice === total - 1}
            className="px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-semibold text-xs"
          >
            Siguiente →
          </button>
        </footer>
      </div>

    </div>
  )
}

export default Slideshow
