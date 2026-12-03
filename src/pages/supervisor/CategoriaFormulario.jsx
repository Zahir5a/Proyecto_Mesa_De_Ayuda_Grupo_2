import { Navigate, useNavigate, useParams } from 'react-router-dom'
import FormularioCategoria from '../../components/categorias/FormularioCategoria'
import { useCatalogo } from '../../hooks/useCatalogo'
import { useTickets } from '../../hooks/useTickets'
import { useToast } from '../../hooks/useToast'
import { buscarCategoria } from '../../utils/catalogo'
import { estaEnCurso } from '../../utils/tickets'
import './catalogo.css'

function CategoriaFormulario() {
    const { id: parametro } = useParams()
    const id = parametro ? Number(parametro) : null
    const navigate = useNavigate()
    const { categorias, crearCategoria, editarCategoria, eliminarCategoria } = useCatalogo()
    const { tickets } = useTickets()
    const { exito, error } = useToast()
    const volver = () => navigate('/supervisor/categorias')

    const encontrada = id ? buscarCategoria(categorias, id) : null
    const abiertos = tickets.filter((t) => estaEnCurso(t) && (t.categoriaId === id || t.subcategoriaId === id)).length
    if (id && encontrada === null) {
        return <Navigate to="/supervisor/categorias" replace />
    }

    async function guardar(datos) {
        const resultado = id ? await editarCategoria(id, datos) : await crearCategoria(datos)
        if (!resultado.ok) {
            if (resultado.motivo !== 'nombre_repetido') error(resultado.mensaje)
            return resultado
        }

        const tipo = datos.padreId ? 'Subcategoría' : 'Categoría'
        exito(`${tipo} “${datos.nombre.trim()}” ${id ? 'actualizada' : 'creada'} correctamente.`)
        volver()
        return resultado
    }

    async function eliminar() {
        const resultado = await eliminarCategoria(id)
        if (resultado.ok) {
            exito(`“${encontrada.categoria.nombre}” se eliminó del catálogo.`)
        } else {
            error(resultado.mensaje)
        }
        volver()
    }

    const inicial = encontrada && {
        nombre: encontrada.categoria.nombre,
        padreId: encontrada.padre ? encontrada.padre.id : '',
        prioridad: encontrada.categoria.prioridad,
        tiempoEsperado: encontrada.categoria.tiempoEsperado,
        descripcion: encontrada.categoria.descripcion ?? '',
        activa: encontrada.categoria.estado === 'activa',
    }

    return (
        <div className="categorias-page">
            <FormularioCategoria
                key={id ?? 'nueva'}
                inicial={inicial}
                ticketsAbiertos={abiertos}
                categoriasPadre={categorias}
                onCancelar={volver}
                onGuardar={guardar}
                onEliminar={eliminar}
            />
        </div>
    )
}

export default CategoriaFormulario
