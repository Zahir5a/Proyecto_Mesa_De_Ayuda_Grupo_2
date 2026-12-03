import { PLAZO_REAPERTURA_DIAS } from '../data/tickets'
import { sumarDias } from './plazos'

export const ASPECTOS = [
    { id: 'rapidez', nombre: 'Rapidez' },
    { id: 'trato', nombre: 'Trato del técnico' },
    { id: 'solucion', nombre: 'Solución del problema' },
]

export const ETIQUETA_PUNTAJE = { 1: 'Muy mala', 2: 'Mala', 3: 'Regular', 4: 'Buena atención', 5: 'Excelente' }

export const respondida = (e) => e.general !== null

export function encuestasDeUsuario(lista, usuarioId) {
    return lista.filter((e) => e.usuarioId === usuarioId && respondida(e))
}

export function buscarEncuesta(lista, codigo) {
    return lista.find((e) => e.codigo === codigo && e.usuarioId !== null) ?? null
}

export function limiteEncuesta(ticket) {
    return ticket.cerradoEn ? sumarDias(ticket.cerradoEn, PLAZO_REAPERTURA_DIAS) : null
}

export function dentroDelPlazo(ticket) {
    const limite = limiteEncuesta(ticket)
    return limite !== null && new Date() <= limite
}

export function promedio(valores) {
    return valores.length === 0 ? 0 : valores.reduce((suma, v) => suma + v, 0) / valores.length
}

export function encuestasDelPeriodo(lista, periodo) {
    return lista.filter((e) => {
        const fecha = new Date(e.respondidaEn ?? e.enviadaEn)
        if (periodo.desde && fecha < periodo.desde) return false
        if (periodo.hasta && fecha > periodo.hasta) return false
        return true
    })
}

export function promediosPor(lista, clave) {
    const grupos = new Map()
    for (const e of lista.filter(respondida)) {
        if (!grupos.has(e[clave])) grupos.set(e[clave], [])
        grupos.get(e[clave]).push(e)
    }
    return [...grupos.entries()].map(([id, items]) => ({
        id,
        encuestas: items.length,
        general: promedio(items.map((e) => e.general)),
        rapidez: promedio(items.map((e) => e.rapidez)),
        trato: promedio(items.map((e) => e.trato)),
        solucion: promedio(items.map((e) => e.solucion)),
        categorias: items.map((e) => e.categoriaId),
    }))
}

export function tasaDeRespuesta(lista) {
    return lista.length === 0 ? 0 : Math.round((lista.filter(respondida).length / lista.length) * 100)
}
