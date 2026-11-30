import { useId, useState } from 'react'
import SimuladorHogar from './SimuladorHogar'

const dinero = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  maximumFractionDigits: 0,
})

const compacto = new Intl.NumberFormat('es-MX', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

const referenciasMexico = {
  ingresoMensualHogar: 25955,
  integrantesHogar: 3.35,
  canastaAlimentariaPersona: 2594.39,
  canastaTotalPersona: 4985.47,
}

const formatoDinero = (valor) => dinero.format(Number.isFinite(valor) ? valor : 0)

const interpolarMensaje = (mensaje, valores) => mensaje.replace(/\$\{([^}]+)\}|\{([^}]+)\}/g, (_, conDolar, sinDolar) => {
  const clave = conDolar || sinDolar
  return valores[clave] ?? `{${clave}}`
})

const controlesPorTipo = {
  entorno: [
    { key: 'ingreso', label: 'Ingreso mensual por hogar', min: 8000, max: 60000, step: 1000, formato: formatoDinero },
    { key: 'integrantes', label: 'Personas en el hogar', min: 1, max: 8, step: 0.1, formato: (v) => Number(v).toFixed(1) },
    { key: 'crecimientoIngreso', label: 'Aumento anual del ingreso', min: 0, max: 15, step: 0.5, formato: (v) => `${v}%` },
    { key: 'inflacion', label: 'Inflación anual simulada', min: 0, max: 20, step: 0.5, formato: (v) => `${v}%` },
    { key: 'años', label: 'Horizonte', min: 1, max: 10, step: 1, formato: (v) => `${v} años` },
  ],
  presupuesto: [
    { key: 'ingreso', label: 'Ingreso mensual del hogar', min: 8000, max: 60000, step: 1000, formato: formatoDinero },
    { key: 'integrantes', label: 'Personas en el hogar', min: 1, max: 8, step: 0.1, formato: (v) => Number(v).toFixed(1) },
    { key: 'otrosGastos', label: 'Otros gastos mensuales', min: 0, max: 20000, step: 500, formato: formatoDinero },
    { key: 'inflacion', label: 'Aumento anual de precios', min: 0, max: 20, step: 0.5, formato: (v) => `${v}%` },
  ],
  ahorro: [
    { key: 'aportacion', label: 'Aportación mensual', min: 0, max: 10000, step: 250, formato: formatoDinero },
    { key: 'rendimiento', label: 'Rendimiento anual supuesto', min: 0, max: 20, step: 0.5, formato: (v) => `${v}%` },
    { key: 'años', label: 'Tiempo de ahorro', min: 1, max: 30, step: 1, formato: (v) => `${v} años` },
  ],
  afore: [
    { key: 'salarioMensual', label: 'Salario mensual supuesto', min: 5000, max: 100000, step: 1000, formato: formatoDinero },
    { key: 'aportacionVoluntaria', label: 'Aportación voluntaria mensual', min: 0, max: 10000, step: 250, formato: formatoDinero },
    { key: 'rendimiento', label: 'Rendimiento anual supuesto', min: 0, max: 15, step: 0.5, formato: (v) => `${v}%` },
    { key: 'añosTrabajados', label: 'Años de aportaciones', min: 1, max: 40, step: 1, formato: (v) => `${v} años` },
    { key: 'semanasCotizadas', label: 'Semanas cotizadas', min: 0, max: 2000, step: 50, formato: (v) => `${v} semanas` },
    { key: 'edadRetiro', label: 'Edad de retiro supuesta', min: 60, max: 65, step: 1, formato: (v) => `${v} años` },
  ],
  interes: [
    { key: 'capital', label: 'Capital inicial', min: 1000, max: 100000, step: 1000, formato: formatoDinero },
    { key: 'tasa', label: 'Tasa por periodo', min: 0, max: 15, step: 0.5, formato: (v) => `${v}%` },
    { key: 'periodos', label: 'Número de periodos', min: 1, max: 36, step: 1, formato: (v) => `${v}` },
  ],
  interes_simple: [
    { key: 'capital', label: 'Capital inicial', min: 1000, max: 100000, step: 1000, formato: formatoDinero },
    { key: 'tasa', label: 'Tasa por periodo', min: 0, max: 15, step: 0.5, formato: (v) => `${v}%` },
    { key: 'periodos', label: 'Número de periodos', min: 1, max: 36, step: 1, formato: (v) => `${v}` },
  ],
  interes_compuesto: [
    { key: 'capital', label: 'Capital inicial', min: 1000, max: 100000, step: 1000, formato: formatoDinero },
    { key: 'tasa', label: 'Tasa por periodo', min: 0, max: 15, step: 0.5, formato: (v) => `${v}%` },
    { key: 'periodos', label: 'Número de periodos', min: 1, max: 36, step: 1, formato: (v) => `${v}` },
  ],
  credito: [
    { key: 'monto', label: 'Monto del crédito', min: 5000, max: 200000, step: 5000, formato: formatoDinero },
    { key: 'cat', label: 'CAT anual de ejemplo', min: 5, max: 150, step: 1, formato: (v) => `${v}%` },
    { key: 'meses', label: 'Plazo', min: 3, max: 60, step: 1, formato: (v) => `${v} meses` },
    { key: 'ingresoMensual', label: 'Ingreso mensual de referencia', min: 0, max: 100000, step: 1000, formato: formatoDinero },
  ],
  tdc: [
    { key: 'saldoInicial', label: 'Saldo inicial', min: 0, max: 50000, step: 500, formato: formatoDinero },
    { key: 'tasa', label: 'Tasa mensual', min: 0, max: 10, step: 0.1, formato: (v) => `${v}%` },
    { key: 'pago', label: 'Pago mensual', min: 0, max: 10000, step: 100, formato: formatoDinero },
    { key: 'compras', label: 'Compras mensuales', min: 0, max: 10000, step: 100, formato: formatoDinero },
    { key: 'meses', label: 'Horizonte', min: 1, max: 24, step: 1, formato: (v) => `${v} meses` },
  ],
  buro: [
    { key: 'puntuales', label: 'Pagos puntuales de 12', min: 0, max: 12, step: 1, formato: (v) => `${v}` },
    { key: 'atrasados', label: 'Pagos atrasados de 12', min: 0, max: 12, step: 1, formato: (v) => `${v}` },
    { key: 'sinRegistro', label: 'Periodos sin registro de 12', min: 0, max: 12, step: 1, formato: (v) => `${v}` },
    { key: 'deudasActivas', label: 'Deudas activas', min: 0, max: 5, step: 1, formato: (v) => `${v}` },
    { key: 'montoDeuda', label: 'Monto de deuda ilustrativo', min: 0, max: 100000, step: 500, formato: formatoDinero },
  ],
  riesgo: [
    { key: 'ingreso', label: 'Ingreso mensual', min: 8000, max: 60000, step: 1000, formato: formatoDinero },
    { key: 'gasto', label: 'Gastos mensuales', min: 4000, max: 50000, step: 1000, formato: formatoDinero },
    { key: 'fondo', label: 'Fondo para imprevistos', min: 0, max: 100000, step: 2000, formato: formatoDinero },
    { key: 'caida', label: 'Caída de ingreso simulada', min: 0, max: 50, step: 1, formato: (v) => `${v}%` },
  ],
}

function generarModelo(tipo, valores, configuracion, regimenAfore) {
  if (tipo === 'entorno') {
    const pasos = Number(valores.años)
    const ingreso = Array.from({ length: pasos + 1 }, (_, año) => valores.ingreso * ((1 + valores.crecimientoIngreso / 100) ** año))
    const canastaBase = Number(valores.canastaPorPersona || referenciasMexico.canastaTotalPersona)
    const canastaInicial = canastaBase * Number(valores.integrantes)
    const canasta = Array.from({ length: pasos + 1 }, (_, año) => canastaInicial * ((1 + valores.inflacion / 100) ** año))
    const diferenciaFinal = ingreso.at(-1) - canasta.at(-1)
    const alcanza = diferenciaFinal >= 0
    return {
      eje: 'Años',
      series: [
        { nombre: 'Ingreso mensual', color: configuracion.colores?.ingreso || '#16a34a', valores: ingreso },
        { nombre: 'Costo de la canasta', color: configuracion.colores?.canasta || '#dc2626', valores: canasta },
      ],
      metricas: [
        { etiqueta: 'Ingreso al final', valor: formatoDinero(ingreso.at(-1)) },
        { etiqueta: 'Canasta al final', valor: formatoDinero(canasta.at(-1)) },
        { etiqueta: 'Diferencia mensual', valor: formatoDinero(diferenciaFinal) },
      ],
      reemplazos: {
        años: pasos,
        ingresoFinal: formatoDinero(ingreso.at(-1)),
        integrantes: Number(valores.integrantes).toFixed(1),
        canastaFinal: formatoDinero(canasta.at(-1)),
        veredicto: alcanza
          ? 'El ingreso supera el costo estimado de la canasta.'
          : 'El costo estimado de la canasta supera el ingreso.',
      },
      observacion: alcanza
        ? `En el año ${pasos}, el ingreso supera la canasta por ${formatoDinero(diferenciaFinal)} al mes.`
        : 'En este escenario, el costo estimado de la canasta supera el ingreso al final del periodo.',
      estado: alcanza ? 'positivo' : 'negativo',
      nota: 'Referencias de escala: ingreso promedio mensual por hogar, ENIGH 2024; canasta urbana de alimentos y otros bienes, INEGI octubre de 2026. Son periodos distintos y un promedio no describe a cada hogar.',
    }
  }

  if (tipo === 'presupuesto') {
    const meses = Array.from({ length: 13 }, (_, mes) => mes)
    const canastaBase = referenciasMexico.canastaTotalPersona * Number(valores.integrantes)
    const gastos = meses.map((mes) => (canastaBase + Number(valores.otrosGastos)) * ((1 + valores.inflacion / 100) ** (mes / 12)))
    const canasta = meses.map((mes) => canastaBase * ((1 + valores.inflacion / 100) ** (mes / 12)))
    const disponibleFinal = Number(valores.ingreso) - gastos.at(-1)
    return {
      eje: 'Meses',
      series: [
        { nombre: 'Ingreso mensual', color: '#2563eb', valores: meses.map(() => valores.ingreso) },
        { nombre: 'Canasta urbana estimada', color: '#16a34a', valores: canasta },
        { nombre: 'Canasta + otros gastos', color: '#f59e0b', valores: gastos },
      ],
      metricas: [
        { etiqueta: 'Ingreso menos canasta hoy', valor: formatoDinero(valores.ingreso - canastaBase) },
        { etiqueta: 'Disponible en 12 meses', valor: formatoDinero(disponibleFinal) },
      ],
      observacion: disponibleFinal >= 0
        ? 'Con estos gastos estimados, el ingreso aún cubre el escenario al cabo de 12 meses.'
        : 'Con estos gastos estimados, faltaría dinero para cubrir el escenario al cabo de 12 meses.',
      nota: 'La canasta urbana INEGI incluye alimentos y otros bienes y servicios esenciales por persona; el simulador la multiplica por las personas del hogar. No equivale al gasto real de todas las familias.',
    }
  }

  if (tipo === 'afore') {
    const parametros = configuracion.parametros || {}
    const meses = Math.max(1, Number(valores.añosTrabajados) * 12)
    const tasaObligatoria = Number(parametros.tasaObligatoria ?? 0.065)
    const aporteObligatorio = Number(valores.salarioMensual) * tasaObligatoria
    const aporteMensual = aporteObligatorio + Number(valores.aportacionVoluntaria)
    const tasaMensual = (1 + Number(valores.rendimiento) / 100) ** (1 / 12) - 1
    let saldoFinal = 0
    for (let mes = 0; mes < meses; mes += 1) {
      saldoFinal = saldoFinal * (1 + tasaMensual) + aporteMensual
    }

    const totalAportado = aporteMensual * meses
    const totalRendimiento = saldoFinal - totalAportado
    const semanasRequeridas = regimenAfore === 'ley97'
      ? Number(parametros.semanasMinimasLey97 || 750)
      : Number(parametros.semanasMinimasLey2020 || 1000)
    const edadValida = Number(valores.edadRetiro) >= Number(parametros.edadMinimaRetiro || 60)
    const cumpleSemanas = Number(valores.semanasCotizadas) >= semanasRequeridas
    const mensajeSemanas = cumpleSemanas
      ? `Alcanza la referencia de ${semanasRequeridas} semanas del régimen seleccionado.`
      : `Faltan ${semanasRequeridas - Number(valores.semanasCotizadas)} semanas para esa referencia.`

    return {
      composicion: [
        { nombre: 'Aportaciones obligatorias', valor: aporteObligatorio * meses, color: configuracion.colores?.obligatorias || '#2563eb' },
        { nombre: 'Aportaciones voluntarias', valor: Number(valores.aportacionVoluntaria) * meses, color: configuracion.colores?.voluntarias || '#16a34a' },
        { nombre: 'Rendimiento supuesto', valor: Math.max(0, totalRendimiento), color: configuracion.colores?.rendimiento || '#7c3aed' },
      ],
      semanasRequeridas,
      cumpleSemanas,
      edadValida,
      metricas: [
        { etiqueta: 'Saldo simulado al retiro', valor: formatoDinero(saldoFinal) },
        { etiqueta: 'Total aportado', valor: formatoDinero(totalAportado) },
        { etiqueta: 'Rendimiento supuesto', valor: formatoDinero(totalRendimiento) },
      ],
      reemplazos: {
        salarioMensual: formatoDinero(valores.salarioMensual),
        añosTrabajados: valores.añosTrabajados,
        saldoFinal: formatoDinero(saldoFinal),
        totalAportado: formatoDinero(totalAportado),
        totalRendimiento: formatoDinero(totalRendimiento),
        alertaSemanas: `${mensajeSemanas} ${edadValida ? 'La edad está en el rango supuesto.' : 'La edad está por debajo de la referencia mínima.'}`,
      },
      observacion: `${mensajeSemanas} Esta estimación no calcula una pensión ni confirma elegibilidad.`,
    }
  }

  if (tipo === 'ahorro') {
    const meses = Number(valores.años) * 12
    const tasaMensual = (1 + valores.rendimiento / 100) ** (1 / 12) - 1
    let saldo = 0
    const acumulado = [0]
    const aportado = [0]
    for (let mes = 1; mes <= meses; mes += 1) {
      saldo = saldo * (1 + tasaMensual) + Number(valores.aportacion)
      acumulado.push(saldo)
      aportado.push(mes * Number(valores.aportacion))
    }
    return {
      eje: 'Meses',
      series: [
        { nombre: 'Saldo con rendimiento', color: '#16a34a', valores: acumulado },
        { nombre: 'Aportaciones acumuladas', color: '#2563eb', valores: aportado },
      ],
      metricas: [
        { etiqueta: 'Total aportado', valor: formatoDinero(aportado.at(-1)) },
        { etiqueta: 'Saldo simulado', valor: formatoDinero(acumulado.at(-1)) },
        { etiqueta: 'Rendimiento supuesto', valor: formatoDinero(acumulado.at(-1) - aportado.at(-1)) },
      ],
      observacion: 'El saldo supone aportaciones al final de cada mes y un rendimiento constante; el resultado real puede variar y no está garantizado.',
    }
  }

  if (['interes', 'interes_simple', 'interes_compuesto'].includes(tipo)) {
    const periodos = Number(valores.periodos)
    const simple = []
    const compuesto = []
    for (let periodo = 0; periodo <= periodos; periodo += 1) {
      simple.push(valores.capital * (1 + (valores.tasa / 100) * periodo))
      compuesto.push(valores.capital * ((1 + valores.tasa / 100) ** periodo))
    }
    const esSimple = tipo === 'interes_simple'
    const series = esSimple
      ? [{ nombre: 'Interés simple', color: configuracion.colores?.interes || '#2563eb', valores: simple }]
      : [
          { nombre: 'Interés simple', color: configuracion.colores?.simple || '#94a3b8', valores: simple },
          { nombre: 'Interés compuesto', color: configuracion.colores?.compuesto || '#2563eb', valores: compuesto },
        ]
    return {
      eje: 'Periodos',
      series,
      metricas: [
        { etiqueta: esSimple ? 'Interés total' : 'Monto simple', valor: formatoDinero(esSimple ? simple.at(-1) - Number(valores.capital) : simple.at(-1)) },
        { etiqueta: esSimple ? 'Monto final' : 'Monto compuesto', valor: formatoDinero(esSimple ? simple.at(-1) : compuesto.at(-1)) },
        ...(!esSimple ? [{ etiqueta: 'Diferencia al final', valor: formatoDinero(compuesto.at(-1) - simple.at(-1)) }] : []),
      ],
      reemplazos: {
        capital: formatoDinero(valores.capital),
        tasa: valores.tasa,
        periodos,
        interesTotal: formatoDinero(simple.at(-1) - Number(valores.capital)),
        montoFinal: formatoDinero(simple.at(-1)),
        montoSimple: formatoDinero(simple.at(-1)),
        montoCompuesto: formatoDinero(compuesto.at(-1)),
        diferencia: formatoDinero(compuesto.at(-1) - simple.at(-1)),
      },
      observacion: 'Con interés simple, la tasa se aplica al capital inicial; con compuesto, se aplica al saldo de cada periodo.',
    }
  }

  if (tipo === 'credito') {
    const meses = Number(valores.meses)
    const tasaMensual = Number(valores.cat) / 100 / 12
    const factor = (1 + tasaMensual) ** meses
    const pago = tasaMensual === 0 ? valores.monto / meses : valores.monto * tasaMensual * factor / (factor - 1)
    let saldo = Number(valores.monto)
    const amortizacion = [{ mes: 0, interes: 0, capital: 0, saldo }]
    for (let mes = 1; mes <= meses; mes += 1) {
      const interes = saldo * tasaMensual
      const capital = Math.min(saldo, pago - interes)
      saldo = Math.max(0, saldo - capital)
      amortizacion.push({ mes, interes, capital, saldo })
    }
    const totalPagado = pago * meses
    const totalIntereses = totalPagado - Number(valores.monto)
    const proporcionIngreso = Number(valores.ingresoMensual) > 0 ? pago / Number(valores.ingresoMensual) : null
    const umbralCapacidad = Number(valores.umbralCapacidad ?? 0.3)
    return {
      amortizacion,
      metricas: [
        { etiqueta: 'Pago mensual estimado', valor: formatoDinero(pago) },
        { etiqueta: 'Total estimado', valor: formatoDinero(totalPagado) },
        { etiqueta: 'Costo estimado', valor: formatoDinero(totalIntereses) },
        { etiqueta: 'Pago / ingreso', valor: proporcionIngreso === null ? 'Sin ingreso indicado' : `${(proporcionIngreso * 100).toFixed(1)}%` },
      ],
      reemplazos: {
        totalPagado: formatoDinero(totalPagado),
        totalIntereses: formatoDinero(totalIntereses),
        cuotaMensual: formatoDinero(pago),
        alertaCapacidad: proporcionIngreso === null
          ? 'Indica un ingreso mensual para comparar la cuota.'
          : proporcionIngreso > umbralCapacidad
            ? 'La cuota supera el umbral ilustrativo configurado.'
            : 'La cuota queda dentro del umbral ilustrativo configurado.',
      },
      observacion: proporcionIngreso !== null && proporcionIngreso > umbralCapacidad
        ? `La cuota representa ${(proporcionIngreso * 100).toFixed(1)}% del ingreso de referencia; supera el umbral ilustrativo de ${(umbralCapacidad * 100).toFixed(0)}%.`
        : proporcionIngreso !== null
          ? `La cuota representa ${(proporcionIngreso * 100).toFixed(1)}% del ingreso de referencia. El umbral es solo ilustrativo.`
          : 'Indica un ingreso mensual para comparar la cuota estimada.',
      nota: configuracion.advertencia || 'El CAT se aproxima como una tasa mensual CAT/12 con pagos fijos. No es una cotización real.',
    }
  }

  if (tipo === 'tdc') {
    let saldo = Number(valores.saldoInicial)
    let intereses = 0
    const saldos = [saldo]
    const meses = Number(valores.meses)
    const compras = Number(valores.compras)
    const tasa = Number(valores.tasa) / 100
    const interesesMensuales = []
    for (let mes = 1; mes <= meses; mes += 1) {
      const interes = (saldo + compras) * tasa
      intereses += interes
      interesesMensuales.push(interes)
      saldo = Math.max(0, (saldo + compras) * (1 + tasa) - Number(valores.pago))
      saldos.push(saldo)
    }
    const interesPrimerMes = interesesMensuales[0] || 0
    const saldoFinal = saldos.at(-1)
    return {
      saldos,
      metricas: [
        { etiqueta: 'Interés del primer mes', valor: formatoDinero(interesPrimerMes) },
        { etiqueta: 'Intereses simulados', valor: formatoDinero(intereses) },
        { etiqueta: 'Saldo final', valor: formatoDinero(saldoFinal) },
      ],
      reemplazos: {
        saldoInicial: formatoDinero(valores.saldoInicial),
        compras: formatoDinero(compras),
        interesMes: formatoDinero(interesPrimerMes),
        pago: formatoDinero(valores.pago),
        saldoFinal: formatoDinero(saldoFinal),
        alerta: Number(valores.pago) < interesPrimerMes
          ? 'El pago no cubre el interés del primer mes: el saldo crece.'
          : Number(valores.pago) === interesPrimerMes
            ? 'El pago cubre el interés, pero no reduce el saldo inicial.'
            : 'El pago supera el interés del primer mes.',
      },
      observacion: Number(valores.pago) < interesPrimerMes
        ? 'El pago no cubre el interés del primer mes; con estas compras, la deuda aumenta.'
        : Number(valores.pago) === interesPrimerMes
          ? 'El pago cubre exactamente el interés del primer mes, pero no reduce el saldo.'
          : saldoFinal === 0
            ? 'Con estos valores, el saldo llega a cero durante el periodo simulado.'
            : `Después de ${meses} meses quedarían ${formatoDinero(saldoFinal)}.`,
      nota: configuracion.advertencia || 'Modelo ilustrativo: usa la tasa mensual fija indicada y no incluye comisiones ni mora.',
    }
  }

  if (tipo === 'buro') {
    const puntuales = Math.min(12, Number(valores.puntuales))
    const atrasados = Math.min(12 - puntuales, Number(valores.atrasados))
    const sinRegistro = Math.max(0, 12 - puntuales - atrasados)
    const reglas = configuracion.reglas || {}
    const puntaje = Math.max(0, Math.min(100, Math.round(
      Number(reglas.base ?? 50)
      + puntuales * Number(reglas.pesoPuntual ?? 8)
      + atrasados * Number(reglas.pesoAtrasado ?? -12)
      + sinRegistro * Number(reglas.pesoSinRegistro ?? -2)
      + Number(valores.deudasActivas) * Number(reglas.pesoDeudaActiva ?? -10)
      + Number(valores.montoDeuda) * Number(reglas.pesoMontoDeuda ?? -0.0001)
    )))
    const zona = puntaje < 33 ? 'riesgosa' : puntaje < 66 ? 'neutra' : 'sólida'
    return {
      barras: [
        { nombre: 'Puntuales', valor: puntuales, color: configuracion.colores?.verde || '#16a34a' },
        { nombre: 'Con atraso', valor: atrasados, color: configuracion.colores?.rojo || '#dc2626' },
        { nombre: 'Sin registro', valor: sinRegistro, color: configuracion.colores?.gris || '#94a3b8' },
      ],
      metricas: [
        { etiqueta: 'Pagos puntuales', valor: `${puntuales} de 12` },
        { etiqueta: 'Pagos con atraso', valor: `${atrasados} de 12` },
        { etiqueta: 'Deudas activas', valor: String(valores.deudasActivas) },
        { etiqueta: 'Medidor ilustrativo', valor: `${puntaje}/100 · ${zona}` },
      ],
      puntaje,
      zona,
      reemplazos: {
        puntaje,
        zona,
        puntuales,
        atrasados,
        sinRegistro,
        deudasActivas: valores.deudasActivas,
        montoDeuda: formatoDinero(valores.montoDeuda),
        alerta: 'Es una escala didáctica, no un puntaje oficial.',
      },
      observacion: `Periodos sin registro: ${sinRegistro}. La escala de ${puntaje}/100 es una ilustración configurada, no un puntaje oficial.`,
      nota: configuracion.advertencia,
    }
  }

  if (tipo === 'riesgo') {
    let normal = Number(valores.fondo)
    let choque = Number(valores.fondo)
    const saldoNormal = [normal]
    const saldoChoque = [choque]
    for (let mes = 1; mes <= 12; mes += 1) {
      normal += Number(valores.ingreso) - Number(valores.gasto)
      choque += Number(valores.ingreso) * (1 - valores.caida / 100) - Number(valores.gasto)
      saldoNormal.push(normal)
      saldoChoque.push(choque)
    }
    return {
      eje: 'Meses',
      series: [
        { nombre: 'Sin caída de ingreso', color: '#2563eb', valores: saldoNormal },
        { nombre: 'Con caída simulada', color: '#dc2626', valores: saldoChoque },
      ],
      metricas: [
        { etiqueta: 'Fondo tras 12 meses', valor: formatoDinero(saldoNormal.at(-1)) },
        { etiqueta: 'Con el cambio', valor: formatoDinero(saldoChoque.at(-1)) },
      ],
    }
  }

  return null
}

function GraficaLineas({ series, eje }) {
  const ancho = 640
  const alto = 230
  const izquierda = 58
  const derecha = 16
  const arriba = 14
  const abajo = 34
  const valores = series.flatMap((serie) => serie.valores)
  const minimo = Math.min(0, ...valores)
  const maximo = Math.max(0, ...valores)
  const rango = maximo - minimo || 1
  const x = (indice, cantidad) => izquierda + (indice / Math.max(1, cantidad - 1)) * (ancho - izquierda - derecha)
  const y = (valor) => arriba + ((maximo - valor) / rango) * (alto - arriba - abajo)
  const marcas = Array.from({ length: 4 }, (_, indice) => maximo - (rango * indice) / 3)
  const cantidad = series[0]?.valores.length ?? 1

  return (
    <div>
      <svg viewBox={`0 0 ${ancho} ${alto}`} className="w-full" role="img" aria-label={`Gráfica de montos por ${eje.toLowerCase()}`}>
        {marcas.map((marca, indice) => (
          <g key={indice}>
            <line x1={izquierda} x2={ancho - derecha} y1={y(marca)} y2={y(marca)} stroke="currentColor" className={marca === 0 ? 'text-slate-400 dark:text-white/30' : 'text-slate-200 dark:text-white/10'} />
            <text x={izquierda - 8} y={y(marca) + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400" fontSize="11">${compacto.format(marca)}</text>
          </g>
        ))}
        {series.map((serie) => {
          const puntos = serie.valores.map((valor, indice) => `${x(indice, cantidad)},${y(valor)}`).join(' ')
          const ultimoIndice = serie.valores.length - 1
          return (
            <g key={serie.nombre}>
              <polygon points={`${x(0, cantidad)},${y(0)} ${puntos} ${x(ultimoIndice, cantidad)},${y(0)}`} fill={serie.color} opacity="0.07" />
              <polyline points={puntos} fill="none" stroke={serie.color} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
              <circle cx={x(ultimoIndice, cantidad)} cy={y(serie.valores[ultimoIndice])} r="4" fill={serie.color} stroke="white" strokeWidth="2">
                <title>{`${serie.nombre}: ${formatoDinero(serie.valores[ultimoIndice])}`}</title>
              </circle>
            </g>
          )
        })}
        <text x={izquierda} y={alto - 8} className="fill-slate-500 dark:fill-slate-400" fontSize="11">0</text>
        <text x={ancho - derecha} y={alto - 8} textAnchor="end" className="fill-slate-500 dark:fill-slate-400" fontSize="11">{cantidad - 1} {eje.toLowerCase()}</text>
      </svg>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {series.map((serie) => (
          <span key={serie.nombre} className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: serie.color }} />
            {serie.nombre}
          </span>
        ))}
      </div>
    </div>
  )
}

function GraficaBarras({ barras }) {
  const maximo = 12
  return (
    <div className="grid grid-cols-3 gap-3 py-3" role="img" aria-label="Pagos puntuales, pagos con atraso y periodos sin registro en un ejemplo ficticio">
      {barras.map((barra) => (
        <div key={barra.nombre} className="flex flex-col items-center gap-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{barra.valor}</span>
          <div className="flex h-28 w-full items-end justify-center rounded-md bg-slate-100 dark:bg-white/5">
            <div className="w-3/5 rounded-t-md transition-[height] duration-200" style={{ height: `${(barra.valor / maximo) * 100}%`, backgroundColor: barra.color, minHeight: barra.valor ? '0.35rem' : '0' }} />
          </div>
          <span className="text-center text-xs text-slate-600 dark:text-slate-300">{barra.nombre}</span>
        </div>
      ))}
    </div>
  )
}

function GraficaAhorro({ series }) {
  const saldo = series[0].valores
  const aportaciones = series[1].valores
  const maximo = Math.max(1, ...saldo)
  const indices = [0, 0.25, 0.5, 0.75, 1]
    .map((fraccion) => Math.round((saldo.length - 1) * fraccion))
    .filter((indice, posicion, lista) => lista.indexOf(indice) === posicion)

  return (
    <div role="img" aria-label="Barras de aportaciones y rendimiento simulado durante el plazo">
      <p className="mb-3 text-xs font-medium text-slate-600 dark:text-slate-300">Aportado y rendimiento supuesto</p>
      <div className="flex h-40 items-end justify-around gap-3 rounded-lg bg-slate-50 px-3 pt-3 dark:bg-white/5">
        {indices.map((indice) => {
          const aportado = aportaciones[indice]
          const rendimiento = Math.max(0, saldo[indice] - aportado)
          const porcentajeAportado = saldo[indice] > 0 ? (aportado / saldo[indice]) * 100 : 0
          return (
            <div key={indice} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[10px] tabular-nums text-slate-500 dark:text-slate-400">{compacto.format(saldo[indice])}</span>
              <div className="flex w-full max-w-10 flex-col justify-end overflow-hidden rounded-t-md" style={{ height: `${(saldo[indice] / maximo) * 100}%` }}>
                {rendimiento > 0 && <div className="min-h-1 bg-emerald-500" style={{ height: `${(rendimiento / saldo[indice]) * 100}%` }} />}
                <div className="min-h-1 bg-blue-500" style={{ height: `${porcentajeAportado}%`, flex: 'none' }} />
              </div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">{Math.round(indice / 12)} a</span>
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-blue-500" />Aportaciones</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />Rendimiento supuesto</span>
      </div>
    </div>
  )
}

function GraficaInteres({ series }) {
  const maximo = Math.max(1, ...series.flatMap((serie) => serie.valores))
  return (
    <div className="space-y-4" role="img" aria-label="Comparación del monto final con interés simple y compuesto">
      <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Monto al final del plazo</p>
      {series.map((serie) => {
        const monto = serie.valores.at(-1)
        return (
          <div key={serie.nombre}>
            <div className="mb-1 flex justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span>{serie.nombre}</span><span className="font-semibold tabular-nums">{formatoDinero(monto)}</span>
            </div>
            <div className="h-5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
              <div className="h-full rounded-full transition-[width]" style={{ width: `${(monto / maximo) * 100}%`, backgroundColor: serie.color }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

function TablaAmortizacion({ filas }) {
  const visibles = filas.length > 7 ? [...filas.slice(0, 6), filas.at(-1)] : filas
  return (
    <div>
      <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">Así se divide el pago y disminuye el saldo</p>
      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-white/10">
        <table className="w-full min-w-[28rem] text-left text-xs">
          <thead className="bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300">
            <tr>
              <th className="px-2 py-2 font-semibold">Mes</th>
              <th className="px-2 py-2 font-semibold">Interés</th>
              <th className="px-2 py-2 font-semibold">Abono a capital</th>
              <th className="px-2 py-2 font-semibold">Saldo</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((fila) => (
              <tr key={fila.mes} className="border-t border-slate-200 dark:border-white/10">
                <td className="px-2 py-2 tabular-nums text-slate-700 dark:text-slate-200">{fila.mes === 0 ? 'Inicio' : fila.mes}</td>
                <td className="px-2 py-2 tabular-nums text-amber-700 dark:text-amber-300">{formatoDinero(fila.interes)}</td>
                <td className="px-2 py-2 tabular-nums text-emerald-700 dark:text-emerald-300">{formatoDinero(fila.capital)}</td>
                <td className="px-2 py-2 tabular-nums font-semibold text-slate-900 dark:text-white">{formatoDinero(fila.saldo)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filas.length > 7 && <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Se muestran los primeros seis meses y el último.</p>}
    </div>
  )
}

function ProyeccionSaldo({ saldos }) {
  const meses = saldos.length - 1
  const maximo = Math.max(1, ...saldos)
  const indices = [0, 0.25, 0.5, 0.75, 1]
    .map((fraccion) => Math.round(meses * fraccion))
    .filter((mes, posicion, lista) => lista.indexOf(mes) === posicion)
  return (
    <div role="img" aria-label="Proyección del saldo de la tarjeta al inicio y cada seis meses">
      <p className="mb-3 text-xs font-medium text-slate-600 dark:text-slate-300">Saldo pendiente en {meses} meses</p>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${indices.length}, minmax(0, 1fr))` }}>
        {indices.map((mes) => {
          const saldo = saldos[mes]
          const porcentaje = (saldo / maximo) * 100
          return (
            <div key={mes} className="rounded-lg bg-slate-100 p-2 text-center dark:bg-white/5">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">{mes === 0 ? 'Inicio' : `${mes} m`}</div>
              <div className="mx-auto my-2 flex h-12 w-3 items-end overflow-hidden rounded-full bg-white dark:bg-slate-700">
                <div className="w-full rounded-full bg-red-500 transition-[height]" style={{ height: `${porcentaje}%` }} />
              </div>
              <div className="text-[10px] font-semibold tabular-nums text-slate-700 dark:text-slate-200">{compacto.format(saldo)}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function VisualAfore({ modelo, valores, regimen, configuracion }) {
  const total = Math.max(1, modelo.composicion.reduce((suma, item) => suma + item.valor, 0))
  const progresoSemanas = Math.min(100, (Number(valores.semanasCotizadas) / modelo.semanasRequeridas) * 100)
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
        <span>Composición estimada del saldo</span>
        <span>{regimen === 'ley97' ? 'Régimen seleccionado: 1997' : 'Régimen seleccionado: 2020'}</span>
      </div>
      <div className="flex h-7 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10" role="img" aria-label="Aportaciones obligatorias, voluntarias y rendimiento supuesto">
        {modelo.composicion.map((item) => (
          <div key={item.nombre} title={`${item.nombre}: ${formatoDinero(item.valor)}`} style={{ width: `${(item.valor / total) * 100}%`, backgroundColor: item.color }} />
        ))}
      </div>
      <div className="mt-3 space-y-1.5">
        {modelo.composicion.map((item) => (
          <div key={item.nombre} className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
              {item.nombre}
            </span>
            <span className="font-semibold tabular-nums">{formatoDinero(item.valor)}</span>
          </div>
        ))}
      </div>
      <div className="mt-5">
        <div className="mb-1 flex justify-between text-xs text-slate-600 dark:text-slate-300">
          <span>Semanas cotizadas: {valores.semanasCotizadas}</span>
          <span>Referencia: {modelo.semanasRequeridas}</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
          <div className={`h-full transition-[width] ${modelo.cumpleSemanas ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${progresoSemanas}%` }} />
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        {modelo.cumpleSemanas ? 'Alcanza la referencia de semanas seleccionada.' : 'Aún no alcanza la referencia de semanas seleccionada.'}
        {' '}{modelo.edadValida ? 'La edad está dentro del supuesto ilustrativo.' : `La edad debe ser al menos ${configuracion.parametros?.edadMinimaRetiro ?? 60} años.`}
      </p>
    </div>
  )
}

function MedidorHistorial({ puntaje, configuracion }) {
  const zonas = configuracion.medidor?.zonas || [
    { desde: 0, hasta: 33, color: '#dc2626', etiqueta: 'Riesgoso' },
    { desde: 33, hasta: 66, color: '#cbd5e1', etiqueta: 'Neutro' },
    { desde: 66, hasta: 100, color: '#16a34a', etiqueta: 'Sólido' },
  ]
  const zona = zonas.find((item) => puntaje >= item.desde && puntaje < item.hasta) || zonas.at(-1)
  return (
    <div>
      <div className="relative mb-2 pt-2">
        <div className="flex h-6 overflow-hidden rounded-full" role="img" aria-label={`Medidor ilustrativo: ${puntaje} de 100, zona ${zona.etiqueta}`}>
          {zonas.map((item) => (
            <div key={item.etiqueta} style={{ width: `${item.hasta - item.desde}%`, backgroundColor: item.color }} />
          ))}
        </div>
        <div className="absolute top-0 h-10 w-1 -translate-x-1/2 rounded-full bg-slate-900 transition-[left] dark:bg-white" style={{ left: `${puntaje}%` }} />
      </div>
      <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
        {zonas.map((item) => <span key={item.etiqueta}>{item.etiqueta}</span>)}
      </div>
      <div className="mt-4 text-center">
        <div className="text-4xl font-bold tabular-nums text-slate-900 dark:text-white">{puntaje}<span className="text-lg text-slate-500 dark:text-slate-400">/100</span></div>
        <div className="text-sm font-semibold" style={{ color: zona.color }}>Zona {zona.etiqueta.toLowerCase()}</div>
      </div>
    </div>
  )
}

function EjemploPagosSemanales({ ejemplo }) {
  const enganche = ejemplo.precioContado * (ejemplo.enganchePorcentaje / 100)
  const pagosSemanales = ejemplo.pagoSemanal * ejemplo.semanas
  const totalPlan = enganche + pagosSemanales
  const diferencia = totalPlan - ejemplo.precioContado
  const escala = Math.max(totalPlan, ejemplo.precioContado)

  return (
    <aside className="mb-5 rounded-xl border border-amber-300/70 bg-amber-50/70 p-4 dark:border-amber-300/20 dark:bg-amber-400/5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h4 className="font-bold text-slate-900 dark:text-white">Ejemplo: teléfono a pagos semanales</h4>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">{ejemplo.producto}</p>
        </div>
        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-300/10 dark:text-amber-100">
          Referencia de Elektra
        </span>
      </div>

      <p className="mt-3 text-sm text-slate-700 dark:text-slate-200">
        Precio listado {formatoDinero(ejemplo.precioContado)} · enganche de {ejemplo.enganchePorcentaje}% ({formatoDinero(enganche)}) · desde {formatoDinero(ejemplo.pagoSemanal)} por semana durante {ejemplo.semanas} semanas.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
        {[
          { etiqueta: 'Pagos semanales', valor: formatoDinero(pagosSemanales) },
          { etiqueta: 'Enganche', valor: formatoDinero(enganche) },
          { etiqueta: 'Total aproximado', valor: formatoDinero(totalPlan) },
          { etiqueta: 'Más que el precio listado', valor: `${formatoDinero(diferencia)} (${((diferencia / ejemplo.precioContado) * 100).toFixed(0)}%)` },
        ].map((metrica) => (
          <div key={metrica.etiqueta} className="rounded-lg bg-white/80 px-3 py-2 dark:bg-slate-900/50">
            <div className="text-xs text-slate-500 dark:text-slate-400">{metrica.etiqueta}</div>
            <div className="mt-0.5 font-semibold tabular-nums text-slate-900 dark:text-white">{metrica.valor}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-2" aria-label="Comparación del precio de contado y el total del plan">
        {[
          { etiqueta: 'Precio listado', valor: ejemplo.precioContado, color: 'bg-blue-600' },
          { etiqueta: 'Total del plan', valor: totalPlan, color: 'bg-amber-500' },
        ].map((barra) => (
          <div key={barra.etiqueta}>
            <div className="mb-1 flex justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span>{barra.etiqueta}</span>
              <span className="font-semibold tabular-nums">{formatoDinero(barra.valor)}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-white dark:bg-slate-900/70">
              <div className={`h-full rounded-full ${barra.color}`} style={{ width: `${(barra.valor / escala) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        Cálculo ilustrativo con el precio publicado y la referencia de pagos; el plan puede variar y no equivale a una tarjeta de crédito.{' '}
        <a href={ejemplo.fuente} target="_blank" rel="noreferrer" className="font-semibold text-blue-700 underline dark:text-blue-300">
          Ver producto en Elektra
        </a>
        {' '}· Consultado el {ejemplo.fechaConsulta}.
      </p>
    </aside>
  )
}

function SimuladorFinanciero({ configuracion }) {
  const id = useId().replaceAll(':', '')
  const [valores, setValores] = useState(configuracion.valores)
  const [abierto, setAbierto] = useState(false)
  const [regimenAfore, setRegimenAfore] = useState('ley2020')
  if (configuracion.tipo === 'familia') {
    return <SimuladorHogar key={configuracion.titulo} configuracion={configuracion} />
  }
  const controles = controlesPorTipo[configuracion.tipo]
  const modelo = controles ? generarModelo(configuracion.tipo, valores, configuracion, regimenAfore) : null
  if (!modelo) {
    return (
      <p role="alert" className="mt-6 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-400/30 dark:bg-red-400/10 dark:text-red-200">
        No se pudo cargar el simulador «{configuracion.tipo}»: revisa su tipo y sus valores iniciales.
      </p>
    )
  }
  const mensaje = configuracion.mensajeDinamico && modelo.reemplazos
    ? interpolarMensaje(configuracion.mensajeDinamico, modelo.reemplazos)
    : modelo.observacion
  const advertencias = [modelo.nota, configuracion.advertencia]
    .filter((nota, indice, notas) => nota && notas.indexOf(nota) === indice)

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
        {abierto ? 'Ocultar simulador' : 'Abrir simulador interactivo'}
      </button>

      {abierto && <section id={`${id}-panel`} className="mt-4 rounded-2xl border border-blue-200 bg-white/80 p-4 shadow-sm dark:border-blue-400/20 dark:bg-slate-800/70 md:p-5" aria-labelledby={`${id}-titulo`}>
        <div className="mb-4">
          <h3 id={`${id}-titulo`} className="text-lg font-bold text-slate-900 dark:text-white">{configuracion.titulo || 'Simulador interactivo'}</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{configuracion.descripcionCorta || configuracion.descripcion}</p>
        </div>

        {configuracion.tipo === 'entorno' && (
          <div className="mb-5 rounded-lg border border-amber-300/70 bg-amber-50/80 px-3 py-2 text-xs leading-relaxed text-slate-700 dark:border-amber-300/20 dark:bg-amber-400/5 dark:text-slate-200">
            Referencias de escala: ingreso promedio por hogar, ENIGH 2024; canasta urbana por persona, INEGI octubre de 2026. Son periodos distintos y no describen a cada hogar.
          </div>
        )}
        {configuracion.ayuda && (
          <p className="mb-4 rounded-lg bg-slate-100 px-3 py-2 text-xs leading-relaxed text-slate-700 dark:bg-white/5 dark:text-slate-200">
            {configuracion.ayuda}
          </p>
        )}
        {configuracion.tipo === 'tdc' && configuracion.ejemploPagos && (
          <EjemploPagosSemanales ejemplo={configuracion.ejemploPagos} />
        )}

        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
          <div className="space-y-4">
            {configuracion.tipo === 'afore' && (
              <label className="block text-sm text-slate-700 dark:text-slate-200">
                Régimen de referencia
                <select
                  value={regimenAfore}
                  onChange={(evento) => setRegimenAfore(evento.target.value)}
                  className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-white/15 dark:bg-slate-900 dark:text-white"
                >
                  <option value="ley2020">Régimen 2020 · referencia de 1,000 semanas</option>
                  <option value="ley97">Régimen 1997 · referencia de 750 semanas</option>
                </select>
              </label>
            )}
            {controles.map((control) => {
              const controlId = `${id}-${control.key}`
              return (
                <div key={control.key}>
                  <div className="mb-1 flex items-baseline justify-between gap-2">
                    <label htmlFor={controlId} className="text-sm text-slate-700 dark:text-slate-200">{control.label}</label>
                    <output htmlFor={controlId} className="whitespace-nowrap text-sm font-semibold tabular-nums text-blue-700 dark:text-blue-300">{control.formato(Number(valores[control.key] ?? 0))}</output>
                  </div>
                  <input
                    id={controlId}
                    type="range"
                    min={control.min}
                    max={control.max}
                    step={control.step}
                    value={valores[control.key] ?? 0}
                    onChange={(evento) => setValores((actual) => {
                      const cantidad = Number(evento.target.value)
                      const siguiente = { ...actual, [control.key]: Number(evento.target.value) }
                      if (configuracion.tipo !== 'buro' || !['puntuales', 'atrasados', 'sinRegistro'].includes(control.key)) {
                        return siguiente
                      }

                      if (control.key === 'puntuales') {
                        siguiente.atrasados = Math.min(Number(actual.atrasados), 12 - cantidad)
                        siguiente.sinRegistro = 12 - cantidad - siguiente.atrasados
                      } else if (control.key === 'atrasados') {
                        siguiente.puntuales = Math.min(Number(actual.puntuales), 12 - cantidad)
                        siguiente.sinRegistro = 12 - siguiente.puntuales - cantidad
                      } else {
                        siguiente.puntuales = Math.min(Number(actual.puntuales), 12 - cantidad)
                        siguiente.atrasados = 12 - siguiente.puntuales - cantidad
                      }
                      return siguiente
                    })}
                    className="h-2 w-full cursor-pointer accent-blue-600"
                  />
                </div>
              )
            })}
            {configuracion.tipo === 'buro' && (
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Pagos puntuales, atrasados y periodos sin registro siempre suman 12. Al aumentar uno, los demás se ajustan para respetar ese total.
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                setValores(configuracion.valores)
                setRegimenAfore('ley2020')
              }}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
            >
              Restablecer valores
            </button>
          </div>

          <div>
            {configuracion.tipo === 'afore' && <VisualAfore modelo={modelo} valores={valores} regimen={regimenAfore} configuracion={configuracion} />}
            {configuracion.tipo === 'ahorro' && <GraficaAhorro series={modelo.series} />}
            {configuracion.tipo === 'interes_simple' && <GraficaLineas series={modelo.series} eje={modelo.eje} />}
            {['interes', 'interes_compuesto'].includes(configuracion.tipo) && <GraficaInteres series={modelo.series} />}
            {configuracion.tipo === 'credito' && <TablaAmortizacion filas={modelo.amortizacion} />}
            {configuracion.tipo === 'tdc' && <ProyeccionSaldo saldos={modelo.saldos} />}
            {configuracion.tipo === 'buro' && <MedidorHistorial puntaje={modelo.puntaje} configuracion={configuracion} />}
            {!['afore', 'ahorro', 'interes', 'interes_simple', 'interes_compuesto', 'credito', 'tdc', 'buro'].includes(configuracion.tipo)
              && (modelo.series ? <GraficaLineas series={modelo.series} eje={modelo.eje} /> : <GraficaBarras barras={modelo.barras} />)}
            <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-3">
              {modelo.metricas.map((metrica) => (
                <div key={metrica.etiqueta} className="rounded-lg bg-slate-100 px-3 py-2 dark:bg-white/5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">{metrica.etiqueta}</div>
                  <div className="mt-0.5 font-semibold tabular-nums text-slate-900 dark:text-white">{metrica.valor}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        {mensaje && (
          <p role="status" className={`mt-4 rounded-lg border px-3 py-2 text-sm leading-relaxed ${modelo.estado === 'positivo' ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-400/20 dark:bg-emerald-400/5 dark:text-emerald-100' : modelo.estado === 'negativo' ? 'border-red-200 bg-red-50 text-red-900 dark:border-red-400/20 dark:bg-red-400/5 dark:text-red-100' : 'border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-400/20 dark:bg-blue-400/5 dark:text-blue-100'}`}>
            {mensaje}
          </p>
        )}
        {configuracion.formula && (
          <details className="mt-4 rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-white/10">
            <summary className="cursor-pointer font-medium text-slate-700 dark:text-slate-200">Ver fórmula del modelo</summary>
            <code className="mt-2 block overflow-x-auto whitespace-pre-wrap text-xs text-slate-600 dark:text-slate-300">{configuracion.formula}</code>
          </details>
        )}
        {advertencias.map((advertencia) => <p key={advertencia} className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{advertencia}</p>)}
      </section>}
    </div>
  )
}

export default SimuladorFinanciero
