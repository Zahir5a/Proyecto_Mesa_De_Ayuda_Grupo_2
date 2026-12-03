export function buscarCategoria(categorias, id) {
    for (const categoria of categorias) {
        if (categoria.id === id) return { categoria, padre: null }
        const sub = categoria.subcategorias.find((s) => s.id === id)
        if (sub) return { categoria: sub, padre: categoria }
    }
    return null
}

export function nombreDeCategoria(categorias, id) {
    const encontrada = buscarCategoria(categorias, id)
    return encontrada ? encontrada.categoria.nombre : String(id)
}

export function contarCategorias(categorias) {
    return {
        categorias: categorias.length,
        activas: categorias.filter((c) => c.estado === 'activa').length,
        subcategorias: categorias.reduce((total, c) => total + c.subcategorias.length, 0),
    }
}

export function categoriasActivas(categorias) {
    return categorias
        .filter((c) => c.estado === 'activa')
        .map((c) => ({ ...c, subcategorias: c.subcategorias.filter((s) => s.estado === 'activa') }))
}

export function buscarTecnico(tecnicos, id) {
    return tecnicos.find((t) => t.id === id) ?? null
}

export function nombrePrioridad(prioridades, id) {
    const prioridad = prioridades.find((p) => p.id === id)
    return prioridad ? prioridad.nombre : id
}
