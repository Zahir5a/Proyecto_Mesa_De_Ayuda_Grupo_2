import { ESTADOS_EN_CURSO, PLAZO_REAPERTURA_DIAS } from '../data/tickets'
import { sumarDias } from './plazos'

export function ticketsDeUsuario(lista, usuarioId) {
    return lista.filter((t) => t.usuarioId === usuarioId)
}

export function buscarTicket(lista, codigo) {
    return lista.find((t) => t.codigo === codigo.toUpperCase()) ?? null
}

export function estaEnCurso(ticket) {
    return ESTADOS_EN_CURSO.includes(ticket.estado)
}

export function estaEnBandeja(ticket) {
    return estaEnCurso(ticket) || ticket.estado === 'resuelto'
}

function esDeHoy(fecha) {
    return fecha !== null && new Date(fecha).toDateString() === new Date().toDateString()
}

export function cargaDe(lista, tecnicoId) {
    const propios = lista.filter((t) => t.tecnicoId === tecnicoId && estaEnCurso(t))
    return { total: propios.length, criticos: propios.filter((t) => t.prioridad === 'critica').length }
}

export function esperaEncuesta(ticket) {
    return Boolean(ticket.encuestaPendiente) && ticket.cerradoEn !== null && new Date() <= sumarDias(ticket.cerradoEn, PLAZO_REAPERTURA_DIAS)
}

export function resumenDeTickets(lista, usuarioId) {
    const propios = ticketsDeUsuario(lista, usuarioId)
    return {
        ticketsReportados: propios.length,
        ticketsAbiertos: propios.filter(estaEnCurso).length,
        encuestaPendiente: propios.filter(esperaEncuesta).length,
    }
}

export function resumenDeTecnico(lista, tecnicoId) {
    const propios = lista.filter((t) => t.tecnicoId === tecnicoId && estaEnBandeja(t))
    return {
        asignados: propios.length,
        enAtencion: propios.filter((t) => t.estado === 'en_atencion').length,
        enEspera: propios.filter((t) => t.estado === 'en_espera').length,
        resueltosHoy: propios.filter((t) => t.estado === 'resuelto' && esDeHoy(t.resueltoEn)).length,
    }
}

export function resumenDeCola(lista) {
    const enCurso = lista.filter(estaEnCurso)
    return {
        cola: enCurso.length,
        colaSinAsignar: enCurso.filter((t) => !t.tecnicoId).length,
    }
}

export function encuestaPendiente(lista, usuarioId) {
    const ticket = ticketsDeUsuario(lista, usuarioId).find(esperaEncuesta)
    if (!ticket) return null
    return { codigo: ticket.codigo, cerradoEn: ticket.cerradoEn, limite: sumarDias(ticket.cerradoEn, PLAZO_REAPERTURA_DIAS) }
}

export function buscarDuplicado(lista, categoriaId, ambiente) {
    const codigo = ambiente.trim().toUpperCase()
    if (!categoriaId || !codigo) return null
    return lista.find((t) => estaEnCurso(t) && t.categoriaId === categoriaId && t.ambiente === codigo) ?? null
}

export function limiteReapertura(ticket) {
    if (ticket.estado !== 'cerrado' || !ticket.cerradoEn) return null
    return sumarDias(ticket.cerradoEn, PLAZO_REAPERTURA_DIAS)
}

export function puedeReabrir(ticket) {
    const limite = limiteReapertura(ticket)
    return limite !== null && new Date() <= limite
}

export function puedeCancelar(ticket) {
    return ticket.estado === 'abierto' && !ticket.tecnicoId
}

export function admiteComentarios(ticket) {
    return ticket.estado !== 'cerrado' && ticket.estado !== 'cancelado'
}

export function puedeAtender(ticket, usuario) {
    return usuario.rol === 'tecnico' && ticket.tecnicoId === usuario.id && admiteComentarios(ticket)
}

export function puedeVerAtencion(ticket, usuario) {
    if (usuario.rol === 'supervisor') return true
    return usuario.rol === 'tecnico' && ticket.tecnicoId === usuario.id
}
