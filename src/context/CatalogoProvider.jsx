import { useEffect, useState } from 'react'
import { CatalogoContext } from './catalogo-context'
import { useAuth } from '../hooks/useAuth'
import api, { fallo } from '../services/api'

const VACIO = { categorias: [], ambientes: [], tecnicos: [], prioridades: [], tiposAmbiente: [], estado: 'cargando' }

async function obtenerCatalogo() {
    const [categorias, ambientes, tecnicos, prioridades, tiposAmbiente] = await Promise.all([
        api.get('/categorias'),
        api.get('/ambientes'),
        api.get('/tecnicos'),
        api.get('/prioridades'),
        api.get('/ambientes/tipos'),
    ])

    return {
        categorias,
        ambientes,
        tecnicos,
        prioridades: prioridades.map((p) => ({ id: p.codigo, nombre: p.nombre, horas: p.horas })),
        tiposAmbiente,
        estado: 'listo',
    }
}

function CatalogoProvider({ children }) {
    const { usuario } = useAuth()
    const [catalogo, setCatalogo] = useState(VACIO)
    const usuarioId = usuario?.id

    useEffect(() => {
        let activo = true

        const cargar = async () => {
            try {
                const datos = await obtenerCatalogo()
                if (activo) setCatalogo(datos)
            } catch {
                if (activo) setCatalogo((previo) => (previo.estado === 'listo' ? previo : { ...VACIO, estado: 'error' }))
            }
        }

        cargar()
        return () => {
            activo = false
        }
    }, [usuarioId])

    async function recargar() {
        setCatalogo(await obtenerCatalogo())
    }

    async function ejecutar(peticion) {
        try {
            const datos = await peticion()
            await recargar()
            return { ok: true, datos }
        } catch (error) {
            return fallo(error)
        }
    }

    const valor = {
        ...catalogo,
        recargar,
        crearCategoria: (datos) => ejecutar(() => api.post('/categorias', datos)),
        editarCategoria: (id, datos) => ejecutar(() => api.put('/categorias/' + id, datos)),
        cambiarEstadoCategoria: (id, activa) => ejecutar(() => api.patch('/categorias/' + id + '/estado', { activa })),
        eliminarCategoria: (id) => ejecutar(() => api.delete('/categorias/' + id)),
        crearAmbiente: (datos) => ejecutar(() => api.post('/ambientes', datos)),
        editarAmbiente: (id, datos) => ejecutar(() => api.put('/ambientes/' + id, datos)),
        eliminarAmbiente: (id) => ejecutar(() => api.delete('/ambientes/' + id)),
        guardarMatriz: (tecnicos) =>
            ejecutar(() => api.put('/tecnicos/categorias', { tecnicos: tecnicos.map((t) => ({ id: t.id, categorias: t.categorias })) })),
    }

    return <CatalogoContext.Provider value={valor}>{children}</CatalogoContext.Provider>
}

export default CatalogoProvider
