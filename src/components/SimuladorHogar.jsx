import { useId, useRef, useState } from 'react'

const dinero = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  maximumFractionDigits: 0,
})

const formatoDinero = (valor) => dinero.format(Number.isFinite(valor) ? valor : 0)

function CampoMonto({ id, label, value, onChange }) {
  return (
    <label className="min-w-24 flex-1 text-xs text-slate-600 dark:text-slate-300">
      {label}
      <span className="mt-1 flex items-center rounded-md border border-slate-300 bg-white px-2 dark:border-white/15 dark:bg-slate-900">
        <span aria-hidden="true">$</span>
        <input
          id={id}
          type="number"
          min="0"
          step="100"
          value={value}
          onChange={(evento) => onChange(Math.max(0, Number(evento.target.value) || 0))}
          className="w-full border-0 bg-transparent py-1.5 text-sm text-slate-900 outline-none focus:ring-0 dark:text-white"
        />
      </span>
    </label>
  )
}

function ListaIngresos({ id, ingresos, onChange, onEliminar }) {
  return (
    <div className="space-y-2">
      {ingresos.map((ingreso) => (
        <div key={ingreso.id} className="rounded-lg border border-slate-200 bg-white p-2 dark:border-white/10 dark:bg-slate-900/50">
          <div className="flex flex-wrap items-end gap-2">
            <label className="min-w-28 flex-1 text-xs text-slate-600 dark:text-slate-300">
              Fuente de ingreso
              <input
                type="text"
                value={ingreso.concepto}
                onChange={(evento) => onChange(ingreso.id, 'concepto', evento.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 dark:border-white/15 dark:bg-slate-900 dark:text-white"
              />
            </label>
            <CampoMonto
              id={`${id}-${ingreso.id}-monto`}
              label="Al mes"
              value={ingreso.monto}
              onChange={(monto) => onChange(ingreso.id, 'monto', monto)}
            />
            <label className="text-xs text-slate-600 dark:text-slate-300">
              Tipo
              <select
                value={ingreso.tipo}
                onChange={(evento) => onChange(ingreso.id, 'tipo', evento.target.value)}
                className="mt-1 block rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 dark:border-white/15 dark:bg-slate-900 dark:text-white"
              >
                <option value="fijo">Fijo</option>
                <option value="variable">Variable</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => onEliminar(ingreso.id)}
              aria-label={`Eliminar ${ingreso.concepto || 'fuente de ingreso'}`}
              className="rounded-md px-2 py-1.5 text-sm text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-400/10"
            >
              Quitar
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

function ListaGastos({ id, gastos, onChange, onEliminar }) {
  return (
    <div className="space-y-2">
      {gastos.map((gasto) => (
        <div key={gasto.id} className="flex flex-wrap items-end gap-2 rounded-lg border border-slate-200 bg-white p-2 dark:border-white/10 dark:bg-slate-900/50">
          <label className="min-w-28 flex-1 text-xs text-slate-600 dark:text-slate-300">
            Gasto mensual
            <input
              type="text"
              value={gasto.concepto}
              onChange={(evento) => onChange(gasto.id, 'concepto', evento.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 dark:border-white/15 dark:bg-slate-900 dark:text-white"
            />
          </label>
          <CampoMonto
            id={`${id}-${gasto.id}-monto`}
            label="Al mes"
            value={gasto.monto}
            onChange={(monto) => onChange(gasto.id, 'monto', monto)}
          />
          <button
            type="button"
            onClick={() => onEliminar(gasto.id)}
            aria-label={`Eliminar ${gasto.concepto || 'gasto'}`}
            className="rounded-md px-2 py-1.5 text-sm text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-400/10"
          >
            Quitar
          </button>
        </div>
      ))}
    </div>
  )
}

function BarraComparacion({ titulo, ingresos, gastos, disponible, escala }) {
  const saldoPositivo = disponible >= 0
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-slate-900/50">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h4 className="font-semibold text-slate-900 dark:text-white">{titulo}</h4>
        <span className={`text-sm font-bold tabular-nums ${saldoPositivo ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'}`}>
          {saldoPositivo ? '+' : ''}{formatoDinero(disponible)}
        </span>
      </div>
      <div className="space-y-2.5">
        <div>
          <div className="mb-1 flex justify-between text-xs text-slate-600 dark:text-slate-300">
            <span>Ingresos</span><span>{formatoDinero(ingresos)}</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10" role="img" aria-label={`Ingresos ${formatoDinero(ingresos)}`}>
            <div className="h-full rounded-full bg-emerald-500 transition-[width]" style={{ width: `${(ingresos / escala) * 100}%` }} />
          </div>
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs text-slate-600 dark:text-slate-300">
            <span>Gastos</span><span>{formatoDinero(gastos)}</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10" role="img" aria-label={`Gastos ${formatoDinero(gastos)}`}>
            <div className="h-full rounded-full bg-orange-500 transition-[width]" style={{ width: `${(gastos / escala) * 100}%` }} />
          </div>
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        {saldoPositivo ? 'Queda disponible para ahorro u otras prioridades.' : 'El escenario muestra un faltante mensual.'}
      </p>
    </div>
  )
}

function SimuladorHogar({ configuracion }) {
  const id = useId().replaceAll(':', '')
  const consecutivo = useRef(0)
  const [abierto, setAbierto] = useState(false)
  const [ingresos, setIngresos] = useState(configuracion.ingresos)
  const [gastos, setGastos] = useState(configuracion.gastos)
  const [caida, setCaida] = useState(25)
  const [nuevoIngreso, setNuevoIngreso] = useState({ concepto: '', monto: 0, tipo: 'fijo' })
  const [nuevoGasto, setNuevoGasto] = useState({ concepto: '', monto: 0 })

  const totalFijo = ingresos.reduce((total, ingreso) => total + (ingreso.tipo === 'fijo' ? ingreso.monto : 0), 0)
  const totalVariable = ingresos.reduce((total, ingreso) => total + (ingreso.tipo === 'variable' ? ingreso.monto : 0), 0)
  const ingresoHabitual = totalFijo + totalVariable
  const ingresoMesBajo = totalFijo + totalVariable * (1 - caida / 100)
  const totalGastos = gastos.reduce((total, gasto) => total + gasto.monto, 0)
  const disponibleHabitual = ingresoHabitual - totalGastos
  const disponibleMesBajo = ingresoMesBajo - totalGastos
  const escala = Math.max(1, ingresoHabitual, ingresoMesBajo, totalGastos)

  const actualizarFila = (setFilas) => (filaId, campo, valor) => {
    setFilas((filas) => filas.map((fila) => (
      fila.id === filaId ? { ...fila, [campo]: valor } : fila
    )))
  }

  const agregarFila = (setFilas, fila) => {
    consecutivo.current += 1
    setFilas((filas) => [...filas, { ...fila, id: `${id}-${consecutivo.current}` }])
  }

  const eliminarFila = (setFilas) => (filaId) => {
    setFilas((filas) => filas.filter((fila) => fila.id !== filaId))
  }

  const reiniciar = () => {
    setIngresos(configuracion.ingresos)
    setGastos(configuracion.gastos)
    setCaida(25)
    setNuevoIngreso({ concepto: '', monto: 0, tipo: 'fijo' })
    setNuevoGasto({ concepto: '', monto: 0 })
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={`${id}-panel`}
        onClick={() => setAbierto((valor) => !valor)}
        className="inline-flex items-center gap-2 rounded-lg border border-blue-300 bg-blue-500/10 px-4 py-2.5 text-sm font-semibold text-blue-800 transition-colors hover:bg-blue-500/15 dark:border-blue-400/30 dark:text-blue-200"
      >
        <span aria-hidden="true" className={`transition-transform ${abierto ? 'rotate-90' : ''}`}>▸</span>
        {abierto ? 'Ocultar simulador' : 'Abrir presupuesto familiar'}
      </button>

      {abierto && (
        <section id={`${id}-panel`} className="mt-4 rounded-2xl border border-blue-200 bg-white/80 p-4 shadow-sm dark:border-blue-400/20 dark:bg-slate-800/70 md:p-5" aria-labelledby={`${id}-titulo`}>
          <div className="mb-4">
            <h3 id={`${id}-titulo`} className="text-lg font-bold text-slate-900 dark:text-white">{configuracion.titulo}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{configuracion.descripcion}</p>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Hogar ficticio y editable. No ingreses información financiera personal.</p>
          </div>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 p-3 dark:border-white/10">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h4 className="font-semibold text-slate-900 dark:text-white">Entradas de dinero</h4>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{formatoDinero(ingresoHabitual)} al mes</span>
                </div>
                <ListaIngresos
                  id={id}
                  ingresos={ingresos}
                  onChange={actualizarFila(setIngresos)}
                  onEliminar={eliminarFila(setIngresos)}
                />
                <div className="mt-3 flex flex-wrap items-end gap-2 border-t border-slate-200 pt-3 dark:border-white/10">
                  <label className="min-w-28 flex-1 text-xs text-slate-600 dark:text-slate-300">
                    Nueva fuente
                    <input
                      type="text"
                      value={nuevoIngreso.concepto}
                      onChange={(evento) => setNuevoIngreso((actual) => ({ ...actual, concepto: evento.target.value }))}
                      placeholder="Ej. propinas"
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 dark:border-white/15 dark:bg-slate-900 dark:text-white"
                    />
                  </label>
                  <CampoMonto id={`${id}-nuevo-ingreso`} label="Al mes" value={nuevoIngreso.monto} onChange={(monto) => setNuevoIngreso((actual) => ({ ...actual, monto }))} />
                  <label className="text-xs text-slate-600 dark:text-slate-300">
                    Tipo
                    <select
                      value={nuevoIngreso.tipo}
                      onChange={(evento) => setNuevoIngreso((actual) => ({ ...actual, tipo: evento.target.value }))}
                      className="mt-1 block rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 dark:border-white/15 dark:bg-slate-900 dark:text-white"
                    >
                      <option value="fijo">Fijo</option>
                      <option value="variable">Variable</option>
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (nuevoIngreso.concepto.trim()) {
                        agregarFila(setIngresos, { ...nuevoIngreso, concepto: nuevoIngreso.concepto.trim() })
                        setNuevoIngreso({ concepto: '', monto: 0, tipo: 'fijo' })
                      }
                    }}
                    disabled={!nuevoIngreso.concepto.trim()}
                    className="rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Añadir ingreso
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-3 dark:border-white/10">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h4 className="font-semibold text-slate-900 dark:text-white">Salidas de dinero</h4>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{formatoDinero(totalGastos)} al mes</span>
                </div>
                <ListaGastos
                  id={id}
                  gastos={gastos}
                  onChange={actualizarFila(setGastos)}
                  onEliminar={eliminarFila(setGastos)}
                />
                <div className="mt-3 flex flex-wrap items-end gap-2 border-t border-slate-200 pt-3 dark:border-white/10">
                  <label className="min-w-28 flex-1 text-xs text-slate-600 dark:text-slate-300">
                    Nuevo gasto
                    <input
                      type="text"
                      value={nuevoGasto.concepto}
                      onChange={(evento) => setNuevoGasto((actual) => ({ ...actual, concepto: evento.target.value }))}
                      placeholder="Ej. transporte"
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 dark:border-white/15 dark:bg-slate-900 dark:text-white"
                    />
                  </label>
                  <CampoMonto id={`${id}-nuevo-gasto`} label="Al mes" value={nuevoGasto.monto} onChange={(monto) => setNuevoGasto((actual) => ({ ...actual, monto }))} />
                  <button
                    type="button"
                    onClick={() => {
                      if (nuevoGasto.concepto.trim()) {
                        agregarFila(setGastos, { ...nuevoGasto, concepto: nuevoGasto.concepto.trim() })
                        setNuevoGasto({ concepto: '', monto: 0 })
                      }
                    }}
                    disabled={!nuevoGasto.concepto.trim()}
                    className="rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Añadir gasto
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={reiniciar}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
              >
                Restablecer ejemplo
              </button>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl border border-amber-300/70 bg-amber-50/80 p-3 dark:border-amber-300/20 dark:bg-amber-400/5">
                <label htmlFor={`${id}-caida`} className="flex items-center justify-between gap-2 text-sm font-medium text-slate-800 dark:text-slate-100">
                  <span>Caída temporal de ingresos variables</span>
                  <output htmlFor={`${id}-caida`} className="font-bold tabular-nums text-amber-800 dark:text-amber-200">{caida}%</output>
                </label>
                <input id={`${id}-caida`} type="range" min="0" max="60" step="5" value={caida} onChange={(evento) => setCaida(Number(evento.target.value))} className="mt-2 h-2 w-full cursor-pointer accent-amber-600" />
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Solo afecta a las fuentes marcadas como variables.</p>
              </div>

              <BarraComparacion
                titulo="Mes habitual"
                ingresos={ingresoHabitual}
                gastos={totalGastos}
                disponible={disponibleHabitual}
                escala={escala}
              />
              <BarraComparacion
                titulo={`Mes con caída del ${caida}%`}
                ingresos={ingresoMesBajo}
                gastos={totalGastos}
                disponible={disponibleMesBajo}
                escala={escala}
              />

              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="rounded-lg bg-emerald-500/10 px-2 py-2">
                  <div className="text-xs text-slate-600 dark:text-slate-300">Ingresos fijos</div>
                  <div className="font-semibold tabular-nums text-slate-900 dark:text-white">{formatoDinero(totalFijo)}</div>
                </div>
                <div className="rounded-lg bg-blue-500/10 px-2 py-2">
                  <div className="text-xs text-slate-600 dark:text-slate-300">Ingresos variables</div>
                  <div className="font-semibold tabular-nums text-slate-900 dark:text-white">{formatoDinero(totalVariable)}</div>
                </div>
              </div>
              <p role="status" className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Escenario mensual: los ingresos variables se reducen según el control; los gastos se mantienen. No predice ingresos reales ni sustituye un presupuesto personal.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

export default SimuladorHogar
