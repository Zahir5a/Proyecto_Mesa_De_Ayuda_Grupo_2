import { estaEnCurso } from './tickets'

export function categoriasConAbiertos(categorias, tickets) {
    const enCurso = tickets.filter(estaEnCurso)
    return categorias.map((c) => ({
        ...c,
        ticketsAbiertos: enCurso.filter((t) => t.categoriaId === c.id).length,
        subcategorias: c.subcategorias.map((s) => ({
            ...s,
            ticketsAbiertos: enCurso.filter((t) => t.subcategoriaId === s.id).length,
        })),
    }))
}

export function ambientesConAbiertos(ambientes, tickets) {
    const enCurso = tickets.filter(estaEnCurso)
    return ambientes.map((a) => ({ ...a, ticketsAbiertos: enCurso.filter((t) => t.ambiente === a.codigo).length }))
}
