import { useEffect, useState } from 'react'
import { EncuestaContext } from './encuesta-context'
import { useAuth } from '../hooks/useAuth'
import { useTickets } from '../hooks/useTickets'
import api, { fallo } from '../services/api'
import { respondida } from '../utils/encuestas'

function EncuestaProvider({ children }) {
    const { usuario } = useAuth()
    const { recargar: recargarTickets } = useTickets()
    const usuarioId = usuario?.id ?? null
    const [datos, setDatos] = useState({ usuarioId: null, encuestas: [], estado: 'cargando' })

    useEffect(() => {
        if (usuarioId === null) return undefined
        let activo = true

        const cargar = async () => {
            try {
                const encuestas = await api.get('/encuestas')
                if (activo) setDatos({ usuarioId, encuestas, estado: 'listo' })
            } catch {
                if (activo) setDatos({ usuarioId, encuestas: [], estado: 'error' })
            }
        }

        cargar()
        return () => {
            activo = false
        }
    }, [usuarioId])

    const vigentes = datos.usuarioId === usuarioId

    async function recargar() {
        const encuestas = await api.get('/encuestas')
        setDatos({ usuarioId, encuestas, estado: 'listo' })
    }

    async function guardar(codigo, valores, existente) {
        try {
            const cuerpo = { ...valores, usuarioId }
            if (existente) await api.put('/encuestas/' + encodeURIComponent(codigo), cuerpo)
            else await api.post('/encuestas', { ...cuerpo, codigo })

            await Promise.all([recargar(), recargarTickets()])
            return { ok: true, editada: Boolean(existente) && respondida(existente) }
        } catch (error) {
            return fallo(error)
        }
    }

    const valor = {
        encuestas: vigentes ? datos.encuestas : [],
        estado: vigentes ? datos.estado : 'cargando',
        recargar,
        guardar,
    }

    return <EncuestaContext.Provider value={valor}>{children}</EncuestaContext.Provider>
}

export default EncuestaProvider
