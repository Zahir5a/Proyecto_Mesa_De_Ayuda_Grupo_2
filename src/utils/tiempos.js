import { calcularLimite } from './plazos'

export function horasEsperadas(ticket, { categorias, prioridades }) {
    const categoria = categorias.find((c) => c.id === ticket.categoriaId)
    const sub = categoria ? categoria.subcategorias.find((s) => s.id === ticket.subcategoriaId) : undefined

    if (sub && sub.prioridad === ticket.prioridad) return sub.tiempoEsperado
    const prioridad = prioridades.find((p) => p.id === ticket.prioridad)
    return prioridad ? prioridad.horas : 0
}

export function limiteDe(ticket, catalogo) {
    return calcularLimite(ticket.createdAt, horasEsperadas(ticket, catalogo))
}

export function minutosRestantes(ticket, catalogo, ahora) {
    return (limiteDe(ticket, catalogo) - ahora) / 60000
}

export function fueraDePlazo(ticket, catalogo, ahora) {
    return ['abierto', 'en_atencion', 'reabierto'].includes(ticket.estado) && minutosRestantes(ticket, catalogo, ahora) < 0
}

export function formatearDuracion(minutos) {
    const min = Math.max(0, Math.round(minutos))
    if (min < 60) return `${min} min`
    const horas = Math.floor(min / 60)
    return `${horas} h ${String(min % 60).padStart(2, '0')} min`
}

export function textoPlazo(ticket, catalogo, ahora, formatearFecha) {
    if (ticket.estado === 'resuelto') return { texto: 'Atendido a tiempo', vencido: false }
    if (ticket.estado === 'cerrado') return { texto: `Cerrado el ${formatearFecha(ticket.cerradoEn)}`, vencido: false }
    if (ticket.estado === 'en_espera') {
        const retorno = ticket.retornoEstimado ? ` · retorno ${formatearFecha(ticket.retornoEstimado)}` : ''
        return { texto: `${ticket.motivoEspera || 'En espera'}${retorno}`, vencido: false }
    }
    const restante = minutosRestantes(ticket, catalogo, ahora)
    return restante >= 0
        ? { texto: `Vence en ${formatearDuracion(restante)}`, vencido: false }
        : { texto: `Vencido hace ${formatearDuracion(-restante)}`, vencido: true }
}
