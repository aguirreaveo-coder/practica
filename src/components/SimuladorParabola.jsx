import { useState } from 'react'

const CENTRO = 240
const PASO = 39
const MINIMO = -5
const MAXIMO = 5
const BORDE = CENTRO - MAXIMO * PASO
const LIMITE = 480 - BORDE

function posicionX(valor) {
  return CENTRO + valor * PASO
}

function posicionY(valor) {
  return CENTRO - valor * PASO
}

function formatearNumero(valor) {
  const redondeado = Number(valor.toFixed(2))
  return Object.is(redondeado, -0) ? '0' : String(redondeado)
}

function formatearTermino(valor, variable, primero = false) {
  const signo = valor < 0 ? '−' : primero ? '' : '+ '
  const magnitud = Math.abs(valor)
  const coeficiente = variable && magnitud === 1 ? '' : formatearNumero(magnitud)
  return `${signo}${coeficiente}${variable}`
}

function obtenerRaices(a, b, c) {
  const discriminante = b * b - 4 * a * c
  if (discriminante < -1e-8) return []
  if (Math.abs(discriminante) <= 1e-8) return [-b / (2 * a)]

  const raizDiscriminante = Math.sqrt(discriminante)
  return [
    (-b - raizDiscriminante) / (2 * a),
    (-b + raizDiscriminante) / (2 * a),
  ]
}

function SimuladorParabola() {
  const [a, setA] = useState(1)
  const [b, setB] = useState(0)
  const [c, setC] = useState(-4)
  const raices = obtenerRaices(a, b, c)
  const verticeX = -b / (2 * a)
  const verticeY = a * verticeX * verticeX + b * verticeX + c
  const puntosCurva = Array.from({ length: 401 }, (_, indice) => {
    const x = MINIMO + (indice / 400) * (MAXIMO - MINIMO)
    const y = a * x * x + b * x + c
    return `${indice === 0 ? 'M' : 'L'} ${posicionX(x)} ${posicionY(y)}`
  }).join(' ')
  const formula = [
    formatearTermino(a, 'x²', true),
    ...(b === 0 ? [] : [formatearTermino(b, 'x')]),
    ...(c === 0 ? [] : [formatearTermino(c, '')]),
  ].join(' ')
  const indiceA = a < 0 ? Math.round((a + 3) * 10) : Math.round(a * 10) + 29
  const verticeVisible = verticeX >= MINIMO && verticeX <= MAXIMO && verticeY >= MINIMO && verticeY <= MAXIMO
  const ordenadaVisible = c >= MINIMO && c <= MAXIMO

  const cambiarA = (evento) => {
    const indice = Number(evento.target.value)
    setA(indice < 30 ? (indice - 30) / 10 : (indice - 29) / 10)
  }

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-900/5 dark:border-white/10 dark:bg-slate-900/80">
      <div className="border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-white/10 dark:bg-white/[0.03]">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Simulador de parábolas</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Modifica a, b y c para observar cómo cambia la gráfica y localizar sus puntos importantes.
        </p>
      </div>

      <div className="grid gap-5 p-4 md:grid-cols-[minmax(0,1.3fr)_minmax(15rem,0.9fr)] md:p-5">
        <div className="min-w-0">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10">
            <svg
              viewBox="0 0 480 480"
              role="img"
              aria-label={`Gráfica de y = ${formula}. Vértice (${formatearNumero(verticeX)}, ${formatearNumero(verticeY)}).`}
              className="block h-auto w-full"
            >
              <rect x={BORDE} y={BORDE} width={MAXIMO * PASO * 2} height={MAXIMO * PASO * 2} fill="#ffffff" />
              {Array.from({ length: MAXIMO * 2 + 1 }, (_, indice) => indice - MAXIMO).map((valor) => (
                <g key={valor}>
                  <line
                    x1={posicionX(valor)}
                    y1={BORDE}
                    x2={posicionX(valor)}
                    y2={LIMITE}
                    stroke={valor === 0 ? '#64748b' : '#cbd5e1'}
                    strokeWidth={valor === 0 ? 1.5 : 1}
                    strokeDasharray={valor === 0 ? undefined : '2 3'}
                  />
                  <line
                    x1={BORDE}
                    y1={posicionY(valor)}
                    x2={LIMITE}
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

              <line x1={BORDE} y1={CENTRO} x2={LIMITE + 6} y2={CENTRO} stroke="#2563eb" strokeWidth="2.5" />
              <path d={`M ${LIMITE + 6} ${CENTRO} l -9 -5 v 10 z`} fill="#2563eb" />
              <line x1={CENTRO} y1={LIMITE + 6} x2={CENTRO} y2={BORDE - 6} stroke="#7c3aed" strokeWidth="2.5" />
              <path d={`M ${CENTRO} ${BORDE - 6} l -5 9 h 10 z`} fill="#7c3aed" />
              <text x={LIMITE - 3} y={CENTRO - 10} fill="#1d4ed8" fontSize="15" fontWeight="700">x</text>
              <text x={CENTRO + 10} y={BORDE + 8} fill="#7c3aed" fontSize="15" fontWeight="700">y</text>

              <path d={puntosCurva} fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />

              {raices.filter((raiz) => raiz >= MINIMO && raiz <= MAXIMO).map((raiz, indice) => (
                <g key={`${raiz}-${indice}`}>
                  <circle cx={posicionX(raiz)} cy={CENTRO} r="6" fill="#059669" stroke="white" strokeWidth="2" />
                  <text
                    x={posicionX(raiz)}
                    y={CENTRO + (raiz === 0 ? 30 : -12)}
                    textAnchor="middle"
                    fill="#047857"
                    fontSize="12"
                    fontWeight="700"
                  >
                    {raices.length === 1 ? 'Raíz' : `R${indice + 1}`} ({formatearNumero(raiz)}, 0)
                  </text>
                </g>
              ))}

              {ordenadaVisible && (
                <g>
                  <circle cx={CENTRO} cy={posicionY(c)} r="6" fill="#ea580c" stroke="white" strokeWidth="2" />
                  <text
                    x={CENTRO + 10}
                    y={posicionY(c) + (c >= 0 ? -10 : 18)}
                    fill="#c2410c"
                    fontSize="12"
                    fontWeight="700"
                  >
                    (0, {formatearNumero(c)})
                  </text>
                </g>
              )}

              {verticeVisible && (
                <g>
                  <path
                    d={`M ${posicionX(verticeX)} ${posicionY(verticeY) - 8} l 8 8 -8 8 -8 -8 z`}
                    fill="#db2777"
                    stroke="white"
                    strokeWidth="2"
                  />
                  <text
                    x={posicionX(verticeX) > CENTRO ? posicionX(verticeX) - 10 : posicionX(verticeX) + 10}
                    y={posicionY(verticeY) < CENTRO ? posicionY(verticeY) + 22 : posicionY(verticeY) - 12}
                    textAnchor={posicionX(verticeX) > CENTRO ? 'end' : 'start'}
                    fill="#be185d"
                    fontSize="12"
                    fontWeight="700"
                  >
                    V ({formatearNumero(verticeX)}, {formatearNumero(verticeY)})
                  </text>
                </g>
              )}
            </svg>
          </div>
          <p className="mt-2 text-center font-mono text-sm font-semibold text-slate-700 dark:text-slate-200">
            y = {formula}
          </p>
          <p className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
            La ventana muestra valores de x e y entre −5 y 5.
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <section aria-labelledby="parametros-parabola-titulo" className="rounded-xl border border-slate-200 p-3 dark:border-white/10">
            <h4 id="parametros-parabola-titulo" className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Parámetros de la función
            </h4>
            <div className="mt-3 flex flex-col gap-4">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
                a = {formatearNumero(a)} <span className="text-xs text-slate-500">(no puede ser 0)</span>
                <input
                  type="range"
                  min="0"
                  max="59"
                  step="1"
                  value={indiceA}
                  onChange={cambiarA}
                  className="mt-1 block w-full accent-blue-600"
                  aria-label="Parámetro a"
                />
              </label>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
                b = {formatearNumero(b)}
                <input
                  type="range"
                  min="-5"
                  max="5"
                  step="0.5"
                  value={b}
                  onChange={(evento) => setB(Number(evento.target.value))}
                  className="mt-1 block w-full accent-blue-600"
                  aria-label="Parámetro b"
                />
              </label>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
                c = {formatearNumero(c)}
                <input
                  type="range"
                  min="-5"
                  max="5"
                  step="0.5"
                  value={c}
                  onChange={(evento) => setC(Number(evento.target.value))}
                  className="mt-1 block w-full accent-blue-600"
                  aria-label="Parámetro c"
                />
              </label>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              a cambia la apertura y orientación; b desplaza el vértice horizontalmente; c cambia la ordenada al origen.
            </p>
          </section>

          <section aria-labelledby="puntos-parabola-titulo" className="rounded-xl border border-slate-200 p-3 dark:border-white/10">
            <h4 id="puntos-parabola-titulo" className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Puntos importantes
            </h4>
            <dl className="mt-2 flex flex-col gap-2 text-sm">
              <div className="rounded-lg bg-pink-50 px-3 py-2 dark:bg-pink-400/10">
                <dt className="font-semibold text-pink-800 dark:text-pink-200">Vértice {a > 0 ? '(mínimo)' : '(máximo)'}</dt>
                <dd className="font-mono text-slate-800 dark:text-slate-100">
                  V ({formatearNumero(verticeX)}, {formatearNumero(verticeY)})
                  {!verticeVisible && <span className="font-sans text-xs text-slate-500"> · fuera de la ventana</span>}
                </dd>
              </div>
              <div className="rounded-lg bg-emerald-50 px-3 py-2 dark:bg-emerald-400/10">
                <dt className="font-semibold text-emerald-800 dark:text-emerald-200">Raíces (cortes con el eje x)</dt>
                <dd className="font-mono text-slate-800 dark:text-slate-100">
                  {raices.length === 0
                    ? 'No tiene raíces reales'
                    : raices.map((raiz) => `(${formatearNumero(raiz)}, 0)`).join(' y ')}
                </dd>
                {raices.length > 0 && raices.every((raiz) => raiz < MINIMO || raiz > MAXIMO) && (
                  <dd className="text-xs text-slate-500">Fuera de la ventana gráfica.</dd>
                )}
              </div>
              <div className="rounded-lg bg-orange-50 px-3 py-2 dark:bg-orange-400/10">
                <dt className="font-semibold text-orange-800 dark:text-orange-200">Ordenada al origen (corte con eje y)</dt>
                <dd className="font-mono text-slate-800 dark:text-slate-100">(0, {formatearNumero(c)})</dd>
                {!ordenadaVisible && <dd className="text-xs text-slate-500">Fuera de la ventana gráfica.</dd>}
              </div>
            </dl>
          </section>
        </div>
      </div>
    </section>
  )
}

export default SimuladorParabola
