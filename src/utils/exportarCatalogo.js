import { nombrePrioridad } from './catalogo'

function celda(texto) {
    return '"' + String(texto).replaceAll('"', '""') + '"'
}

export function exportarCatalogo(categorias, prioridades) {
    const filas = [['Categoría', 'Subcategoría', 'Prioridad', 'Tiempo esperado (h hábiles)', 'Tickets abiertos', 'Estado']]

    categorias.forEach((cat) => {
        filas.push([cat.nombre, '', nombrePrioridad(prioridades, cat.prioridad), cat.tiempoEsperado, cat.ticketsAbiertos, cat.estado])
        cat.subcategorias.forEach((sub) => {
            filas.push([cat.nombre, sub.nombre, nombrePrioridad(prioridades, sub.prioridad), sub.tiempoEsperado, sub.ticketsAbiertos, sub.estado])
        })
    })

    const csv = filas.map((fila) => fila.map(celda).join(',')).join('\r\n')
    const enlace = document.createElement('a')
    enlace.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
    enlace.download = 'catalogo-de-servicios.csv'
    enlace.click()
    URL.revokeObjectURL(enlace.href)
}
