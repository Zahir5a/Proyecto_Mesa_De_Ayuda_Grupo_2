import { useEffect, useState } from 'react'
import { TicketContext } from './ticket-context'
import { useAuth } from '../hooks/useAuth'
import api, { fallo } from '../services/api'

const INTERVALO_MS = 30000

function TicketProvider({ children }) {
    const { usuario } = useAuth()
    const usuarioId = usuario?.id ?? null
    const [datos, setDatos] = useState({ usuarioId: null, tickets: [], estado: 'cargando' })

    useEffect(() => {
        if (usuarioId === null) return undefined
        let activo = true

        const cargar = async () => {
            try {
                const tickets = await api.get('/tickets')
                if (activo) setDatos({ usuarioId, tickets, estado: 'listo' })
            } catch {
                if (activo) {
                    setDatos((previo) =>
                        previo.usuarioId === usuarioId && previo.estado === 'listo' ? previo : { usuarioId, tickets: [], estado: 'error' }
                    )
                }
            }
        }

        cargar()
        const intervalo = setInterval(cargar, INTERVALO_MS)
        return () => {
            activo = false
            clearInterval(intervalo)
        }
    }, [usuarioId])

    const vigentes = datos.usuarioId === usuarioId

    async function recargar() {
        const tickets = await api.get('/tickets')
        setDatos({ usuarioId, tickets, estado: 'listo' })
    }

    async function ejecutar(peticion, transformar = () => ({})) {
        try {
            const respuesta = await peticion()
            await recargar()
            return { ok: true, ...transformar(respuesta) }
        } catch (error) {
            return fallo(error)
        }
    }

    const ruta = (codigo, accion) => '/tickets/' + encodeURIComponent(codigo) + '/' + accion

    function asignar(codigos, tecnicoId, opciones = {}) {
        return ejecutar(
            () => api.put('/tickets/tecnico', { codigos, tecnicoId, motivo: opciones.motivo, nota: opciones.nota, usuarioId }),
            (r) => ({ afectados: r.afectados, tecnico: r.tecnico })
        )
    }

    const valor = {
        tickets: vigentes ? datos.tickets : [],
        estado: vigentes ? datos.estado : 'cargando',
        recargar,
        registrar: (ticket) => ejecutar(() => api.post('/tickets', { ...ticket, usuarioId }), (r) => ({ ticket: r })),
        cancelar: (codigo) => ejecutar(() => api.post(ruta(codigo, 'cancelacion'), { usuarioId })),
        reabrir: (codigo, motivo) => ejecutar(() => api.post(ruta(codigo, 'reapertura'), { usuarioId, motivo })),
        comentar: (codigo, texto, tipo = 'publico') => ejecutar(() => api.post(ruta(codigo, 'bitacora'), { usuarioId, texto, tipo })),
        asignar,
        autoasignar: (codigo) => asignar([codigo], usuarioId),
        devolver: (codigos) =>
            ejecutar(() => api.delete('/tickets/tecnico', { codigos, usuarioId }), (r) => ({ afectados: r.afectados, omitidos: r.omitidos })),
        cambiarPrioridad: (codigos, prioridad, motivo) =>
            ejecutar(() => api.put('/tickets/prioridad', { codigos, prioridad, motivo, usuarioId }), (r) => ({ afectados: r.afectados })),
        cambiarEstado: (codigo, estado, valores = {}) =>
            ejecutar(() => api.put(ruta(codigo, 'estado'), { usuarioId, estado, ...valores })),
        cerrar: (codigo, solucion) => ejecutar(() => api.post(ruta(codigo, 'cierre'), { usuarioId, solucion })),
    }

    return <TicketContext.Provider value={valor}>{children}</TicketContext.Provider>
}

export default TicketProvider
