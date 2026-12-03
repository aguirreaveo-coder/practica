import { useRef, useState } from 'react'

const MINIMO = -5
const MAXIMO = 5
const CENTRO = 240
const PASO = 39
const BORDE = CENTRO - MAXIMO * PASO

const partes = [
  {
    id: 'ejeX',
    nombre: 'Eje x',
    color: '#e11d48',
    explicacion: 'El eje x es horizontal. Sobre él se leen los valores de x; sus puntos tienen y = 0.',
  },
  {
    id: 'ejeY',
    nombre: 'Eje y',
    color: '#7c3aed',
    explicacion: 'El eje y es vertical. Sobre él se leen los valores de y; sus puntos tienen x = 0.',
  },
  {
    id: 'cuadrantes',
    nombre: 'Cuadrantes',
    color: '#d97706',
    explicacion: 'Los ejes dividen el plano en cuatro cuadrantes: I (+,+), II (−,+), III (−,−) y IV (+,−).',
  },
  {
    id: 'origen',
    nombre: 'Origen',
    color: '#0891b2',
    explicacion: 'El origen (0, 0) es el punto donde se cruzan los dos ejes.',
  },
  {
    id: 'coordenadas',
    nombre: 'Par ordenado',
    color: '#16a34a',
    explicacion: 'En (x, y), primero avanza horizontalmente según x y después verticalmente según y.',
  },
]

const colorPuntos = ['#2563eb', '#db2777', '#059669', '#ea580c', '#7c3aed']

function posicionX(valor) {
  return CENTRO + valor * PASO
}

function posicionY(valor) {
  return CENTRO - valor * PASO
}

function coordenadaAleatoria() {
  const magnitud = Math.floor(Math.random() * MAXIMO) + 1
  return Math.random() < 0.5 ? -magnitud : magnitud
}

function SimuladorPlanoCartesiano() {
  const [modo, setModo] = useState('explorar')
  const [puntos, setPuntos] = useState([])
  const [coordenadas, setCoordenadas] = useState({ x: '', y: '' })
  const [aviso, setAviso] = useState('')
  const [parteActiva, setParteActiva] = useState(null)
  const [ejercicio, setEjercicio] = useState(null)
  const [respuestaCorrecta, setRespuestaCorrecta] = useState(false)
  const siguientePunto = useRef(0)
  const siguienteEjercicio = useRef(0)

  const agregarPunto = (x, y) => {
    if (puntos.some((punto) => punto.x === x && punto.y === y)) {
      setAviso(`Ya existe un punto en (${x}, ${y}).`)
      return
    }

    siguientePunto.current += 1
    setPuntos((anteriores) => [
      ...anteriores,
      {
        id: siguientePunto.current,
        nombre: `P${siguientePunto.current}`,
        x,
        y,
      },
    ])
    setAviso(`Punto (${x}, ${y}) agregado al plano.`)
  }

  const manejarClicPlano = (evento) => {
    const limites = evento.currentTarget.getBoundingClientRect()
    const xPixel = ((evento.clientX - limites.left) / limites.width) * 480
    const yPixel = ((evento.clientY - limites.top) / limites.height) * 480
    const x = Math.round((xPixel - CENTRO) / PASO)
    const y = Math.round((CENTRO - yPixel) / PASO)

    if (x < MINIMO || x > MAXIMO || y < MINIMO || y > MAXIMO) return

    if (modo === 'practicar') {
      if (!ejercicio || respuestaCorrecta) return
      if (x === ejercicio.x && y === ejercicio.y) {
        setRespuestaCorrecta(true)
        setAviso(`¡Correcto! ${ejercicio.nombre} está en (${x}, ${y}).`)
      } else {
        setAviso(`Ese punto es (${x}, ${y}). Intenta ubicar ${ejercicio.nombre} en el plano.`)
      }
      return
    }

    agregarPunto(x, y)
  }

  const manejarEnvioCoordenadas = (evento) => {
    evento.preventDefault()
    const x = Number(coordenadas.x)
    const y = Number(coordenadas.y)

    if (
      !Number.isInteger(x) ||
      !Number.isInteger(y) ||
      x < MINIMO ||
      x > MAXIMO ||
      y < MINIMO ||
      y > MAXIMO
    ) {
      setAviso('Ingresa coordenadas enteras entre −5 y 5.')
      return
    }

    agregarPunto(x, y)
    setCoordenadas({ x: '', y: '' })
  }

  const generarEjercicio = () => {
    siguienteEjercicio.current += 1
    setModo('practicar')
    setEjercicio({
      nombre: `Punto ${siguienteEjercicio.current}`,
      x: coordenadaAleatoria(),
      y: coordenadaAleatoria(),
    })
    setRespuestaCorrecta(false)
    setAviso('')
  }

  const parteSeleccionada = partes.find((parte) => parte.id === parteActiva)

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-900/5 dark:border-white/10 dark:bg-slate-900/80">
      <div className="border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Simulador de plano cartesiano</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Explora las coordenadas y practica cómo ubicar puntos.
            </p>
          </div>
          <div className="flex rounded-lg border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => {
                setModo('explorar')
                setEjercicio(null)
                setRespuestaCorrecta(false)
                setAviso('')
              }}
              aria-pressed={modo === 'explorar'}
              className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
                modo === 'explorar'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10'
              }`}
            >
              Explorar
            </button>
            <button
              type="button"
              onClick={() => {
                setModo('practicar')
                setEjercicio(null)
                setRespuestaCorrecta(false)
                setAviso('')
              }}
              aria-pressed={modo === 'practicar'}
              className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
                modo === 'practicar'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10'
              }`}
            >
              Practicar
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-5 p-4 md:grid-cols-[minmax(0,1.3fr)_minmax(15rem,0.9fr)] md:p-5">
        <div className="min-w-0">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10">
            <svg
              viewBox="0 0 480 480"
              onClick={manejarClicPlano}
              className={`block h-auto w-full touch-manipulation ${modo === 'explorar' || ejercicio ? 'cursor-crosshair' : 'cursor-default'}`}
              role="img"
              aria-label={
                modo === 'practicar'
                  ? 'Plano cartesiano interactivo. Haz clic en una coordenada para responder.'
                  : 'Plano cartesiano interactivo. Haz clic en una coordenada para añadir un punto.'
              }
            >
              <rect x={BORDE} y={BORDE} width={MAXIMO * PASO} height={MAXIMO * PASO} fill="#8b5cf6" fillOpacity={parteActiva === 'cuadrantes' ? '0.13' : '0'} />
              <rect x={BORDE} y={BORDE} width={MAXIMO * PASO} height={MAXIMO * PASO} transform={`translate(${2 * CENTRO} 0) scale(-1 1)`} fill="#f59e0b" fillOpacity={parteActiva === 'cuadrantes' ? '0.14' : '0'} />
              <rect x={BORDE} y={CENTRO} width={MAXIMO * PASO} height={MAXIMO * PASO} fill="#06b6d4" fillOpacity={parteActiva === 'cuadrantes' ? '0.13' : '0'} />
              <rect x={CENTRO} y={CENTRO} width={MAXIMO * PASO} height={MAXIMO * PASO} fill="#22c55e" fillOpacity={parteActiva === 'cuadrantes' ? '0.13' : '0'} />

              {Array.from({ length: MAXIMO * 2 + 1 }, (_, indice) => indice - MAXIMO).map((valor) => (
                <g key={valor}>
                  <line
                    x1={posicionX(valor)}
                    y1={BORDE}
                    x2={posicionX(valor)}
                    y2={480 - BORDE}
                    stroke={valor === 0 ? '#64748b' : '#cbd5e1'}
                    strokeWidth={valor === 0 ? 1.5 : 1}
                    strokeDasharray={valor === 0 ? undefined : '2 3'}
                  />
                  <line
                    x1={BORDE}
                    y1={posicionY(valor)}
                    x2={480 - BORDE}
                    y2={posicionY(valor)}
                    stroke={valor === 0 ? '#64748b' : '#cbd5e1'}
                    strokeWidth={valor === 0 ? 1.5 : 1}
                    strokeDasharray={valor === 0 ? undefined : '2 3'}
                  />
                  {valor !== 0 && (
                    <>
                      <text x={posicionX(valor)} y={CENTRO + 19} textAnchor="middle" fill="#475569" fontSize="12">{valor}</text>
                      <text x={CENTRO - 11} y={posicionY(valor) + 4} textAnchor="end" fill="#475569" fontSize="12">{valor}</text>
                    </>
                  )}
                </g>
              ))}

              <line
                x1={BORDE}
                y1={CENTRO}
                x2={480 - BORDE + 6}
                y2={CENTRO}
                stroke={parteActiva === 'ejeX' ? '#e11d48' : '#2563eb'}
                strokeWidth={parteActiva === 'ejeX' ? 4 : 2.5}
              />
              <path d={`M ${480 - BORDE + 6} ${CENTRO} l -9 -5 v 10 z`} fill={parteActiva === 'ejeX' ? '#e11d48' : '#2563eb'} />
              <line
                x1={CENTRO}
                y1={480 - BORDE + 6}
                x2={CENTRO}
                y2={BORDE - 6}
                stroke="#7c3aed"
                strokeWidth={parteActiva === 'ejeY' ? 4 : 2.5}
              />
              <path d={`M ${CENTRO} ${BORDE - 6} l -5 9 h 10 z`} fill="#7c3aed" />
              <text x={480 - BORDE - 3} y={CENTRO - 10} fill={parteActiva === 'ejeX' ? '#e11d48' : '#1d4ed8'} fontSize="15" fontWeight="700">x</text>
              <text x={CENTRO + 10} y={BORDE + 8} fill="#7c3aed" fontSize="15" fontWeight="700">y</text>

              {parteActiva === 'cuadrantes' && (
                <>
                  <text x="330" y="145" textAnchor="middle" fill="#b45309" fontSize="19" fontWeight="700">I</text>
                  <text x="150" y="145" textAnchor="middle" fill="#6d28d9" fontSize="19" fontWeight="700">II</text>
                  <text x="150" y="345" textAnchor="middle" fill="#0e7490" fontSize="19" fontWeight="700">III</text>
                  <text x="330" y="345" textAnchor="middle" fill="#15803d" fontSize="19" fontWeight="700">IV</text>
                </>
              )}

              {parteActiva === 'origen' && (
                <circle cx={CENTRO} cy={CENTRO} r="12" fill="#06b6d4" fillOpacity="0.22" stroke="#0891b2" strokeWidth="3" />
              )}
              {parteActiva === 'origen' && (
                <text x={CENTRO + 13} y={CENTRO + 19} fill="#0e7490" fontSize="12" fontWeight="700">(0, 0)</text>
              )}

              {(modo === 'explorar' || parteActiva === 'coordenadas') && puntos.map((punto) => {
                const x = posicionX(punto.x)
                const y = posicionY(punto.y)
                const color = colorPuntos[(punto.id - 1) % colorPuntos.length]
                return (
                  <g key={`proyeccion-${punto.id}`} pointerEvents="none">
                    <line x1={x} y1={y} x2={x} y2={CENTRO} stroke={color} strokeDasharray="5 4" strokeWidth="1.5" />
                    <line x1={x} y1={y} x2={CENTRO} y2={y} stroke={color} strokeDasharray="5 4" strokeWidth="1.5" />
                  </g>
                )
              })}

              {puntos.map((punto) => {
                const color = colorPuntos[(punto.id - 1) % colorPuntos.length]
                return (
                  <g key={punto.id} pointerEvents="none">
                    <circle cx={posicionX(punto.x)} cy={posicionY(punto.y)} r="6" fill={color} stroke="white" strokeWidth="2" />
                    <text x={posicionX(punto.x) + 9} y={posicionY(punto.y) - 8} fill={color} fontSize="12" fontWeight="700">
                      {punto.nombre} ({punto.x}, {punto.y})
                    </text>
                  </g>
                )
              })}

              {modo === 'practicar' && ejercicio && respuestaCorrecta && (
                <g pointerEvents="none">
                  <circle cx={posicionX(ejercicio.x)} cy={posicionY(ejercicio.y)} r="11" fill="none" stroke="#16a34a" strokeWidth="3" />
                </g>
              )}
            </svg>
          </div>
          <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
            {modo === 'explorar'
              ? 'Haz clic en una intersección para agregar un punto.'
              : ejercicio
                ? 'Haz clic en la intersección que corresponde al punto indicado.'
                : 'Genera un ejercicio para comenzar.'}
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <section aria-labelledby="partes-plano-titulo">
            <h4 id="partes-plano-titulo" className="text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Resalta para explicar
            </h4>
            <div className="mt-2 flex flex-wrap gap-2">
              {partes.map((parte) => (
                <button
                  key={parte.id}
                  type="button"
                  onClick={() => setParteActiva((activa) => activa === parte.id ? null : parte.id)}
                  aria-pressed={parteActiva === parte.id}
                  className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${
                    parteActiva === parte.id
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-white/10'
                  }`}
                  style={parteActiva === parte.id ? { backgroundColor: parte.color, borderColor: parte.color } : undefined}
                >
                  {parte.nombre}
                </button>
              ))}
            </div>
            <p className="mt-3 min-h-12 rounded-lg bg-slate-50 px-3 py-2 text-sm leading-relaxed text-slate-700 dark:bg-white/[0.04] dark:text-slate-300" aria-live="polite">
              {parteSeleccionada?.explicacion ?? 'Selecciona una parte del plano para resaltarla y ver qué representa.'}
            </p>
          </section>

          {modo === 'explorar' ? (
            <>
              <form onSubmit={manejarEnvioCoordenadas} className="rounded-xl border border-slate-200 p-3 dark:border-white/10">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Agregar por coordenadas</h4>
                <div className="mt-2 flex items-end gap-2">
                  <label className="min-w-0 flex-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                    x
                    <input
                      type="number"
                      min={MINIMO}
                      max={MAXIMO}
                      step="1"
                      required
                      value={coordenadas.x}
                      onChange={(evento) => setCoordenadas((actuales) => ({ ...actuales, x: evento.target.value }))}
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-white/15 dark:bg-slate-950 dark:text-white"
                      aria-label="Coordenada x"
                    />
                  </label>
                  <label className="min-w-0 flex-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                    y
                    <input
                      type="number"
                      min={MINIMO}
                      max={MAXIMO}
                      step="1"
                      required
                      value={coordenadas.y}
                      onChange={(evento) => setCoordenadas((actuales) => ({ ...actuales, y: evento.target.value }))}
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-white/15 dark:bg-slate-950 dark:text-white"
                      aria-label="Coordenada y"
                    />
                  </label>
                  <button type="submit" className="rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-500">
                    Agregar
                  </button>
                </div>
              </form>

              <section className="min-h-20" aria-labelledby="lista-puntos-titulo">
                <div className="flex items-center justify-between gap-2">
                  <h4 id="lista-puntos-titulo" className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Puntos <span className="text-slate-500">({puntos.length})</span>
                  </h4>
                  {puntos.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setPuntos([])
                        setAviso('Se quitaron todos los puntos.')
                      }}
                      className="text-xs font-semibold text-red-600 hover:underline dark:text-red-400"
                    >
                      Quitar todos
                    </button>
                  )}
                </div>
                {puntos.length > 0 ? (
                  <ul className="mt-2 flex max-h-36 flex-col gap-1 overflow-y-auto">
                    {puntos.map((punto) => (
                      <li key={punto.id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-white/[0.04]">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colorPuntos[(punto.id - 1) % colorPuntos.length] }} />
                          {punto.nombre} <span className="font-mono">({punto.x}, {punto.y})</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setPuntos((actuales) => actuales.filter((actual) => actual.id !== punto.id))
                            setAviso(`Se quitó el punto ${punto.nombre}.`)
                          }}
                          aria-label={`Quitar punto ${punto.nombre} (${punto.x}, ${punto.y})`}
                          className="rounded px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-400/10"
                        >
                          Quitar
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Aún no hay puntos. Haz clic en el plano o escribe sus coordenadas.</p>
                )}
              </section>
            </>
          ) : (
            <section className="rounded-xl border border-blue-200 bg-blue-50/80 p-4 dark:border-blue-400/20 dark:bg-blue-400/[0.07]">
              <h4 className="text-sm font-bold uppercase tracking-wide text-blue-800 dark:text-blue-200">Ubica el punto</h4>
              {ejercicio ? (
                <>
                  <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                    {ejercicio.nombre} <span className="font-mono">({ejercicio.x}, {ejercicio.y})</span>
                  </p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {respuestaCorrecta ? '¡Muy bien! Ya puedes generar otro punto.' : 'Primero ubica x en horizontal y luego y en vertical.'}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Genera un punto aleatorio y haz clic en su ubicación dentro del plano.
                </p>
              )}
              <button
                type="button"
                onClick={generarEjercicio}
                className="mt-3 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-500"
              >
                {ejercicio ? 'Generar otro ejercicio' : 'Generar ejercicio aleatorio'}
              </button>
            </section>
          )}

          {aviso && (
            <p
              role="status"
              className={`rounded-lg px-3 py-2 text-sm ${
                respuestaCorrecta
                  ? 'bg-green-50 text-green-800 dark:bg-green-400/10 dark:text-green-200'
                  : 'bg-slate-50 text-slate-700 dark:bg-white/[0.04] dark:text-slate-300'
              }`}
            >
              {aviso}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

export default SimuladorPlanoCartesiano
