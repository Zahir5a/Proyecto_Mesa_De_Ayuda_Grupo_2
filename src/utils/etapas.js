const ESTADOS_DEL_FLUJO = ['abierto', 'reabierto', 'en_atencion', 'en_espera', 'resuelto', 'cerrado', 'cancelado']
const MINUTO = 60000

function etapasDe(ticket, ahora = Date.now()) {
    const cambios = ticket.historial
        .filter((e) => ESTADOS_DEL_FLUJO.includes(e.tipo))
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))

    return cambios.map((e, i) => {
        const terminal = e.tipo === 'cerrado' || e.tipo === 'cancelado'
        const fin = cambios[i + 1] ? new Date(cambios[i + 1].fecha).getTime() : ahora
        return { ...e, ms: terminal ? 0 : Math.max(0, fin - new Date(e.createdAt).getTime()) }
    })
}

export function minutosPorEtapa(ticket, ahora = Date.now()) {
    const suma = { abierto: 0, en_atencion: 0, en_espera: 0, resuelto: 0 }
    for (const e of etapasDe(ticket, ahora)) {
        const grupo = e.tipo === 'reabierto' ? 'abierto' : e.tipo
        if (grupo in suma) suma[grupo] += e.ms / MINUTO
    }
    return suma
}

export function horasDeAtencion(ticket, ahora = Date.now()) {
    const { en_atencion: atencion, resuelto } = minutosPorEtapa(ticket, ahora)
    return (atencion + resuelto) / 60
}

export function porcentajeEnEspera(ticket, ahora = Date.now()) {
    const minutos = minutosPorEtapa(ticket, ahora)
    const total = minutos.abierto + minutos.en_atencion + minutos.en_espera + minutos.resuelto
    return total === 0 ? 0 : Math.round((minutos.en_espera / total) * 100)
}

export function formatearTiempo(minutos) {
    const total = Math.max(0, Math.round(minutos))
    const dias = Math.floor(total / 1440)
    const horas = Math.floor((total % 1440) / 60)
    const resto = total % 60
    if (dias > 0) return `${dias} d ${horas} h ${resto} min`
    if (horas > 0) return `${horas} h ${resto} min`
    return `${resto} min`
}

export function lineaDeTiempo(ticket, ahora = Date.now()) {
    const eventos = [...ticket.historial].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))

    return eventos.map((e, i) => {
        const terminal = e.tipo === 'cerrado' || e.tipo === 'cancelado'
        const fin = eventos[i + 1] ? new Date(eventos[i + 1].fecha).getTime() : ahora
        return { ...e, ms: terminal ? 0 : Math.max(0, fin - new Date(e.createdAt).getTime()) }
    })
}
