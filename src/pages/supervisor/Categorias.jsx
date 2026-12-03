import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TablaCategoria from '../../components/categorias/TablaCategoria'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { useCatalogo } from '../../hooks/useCatalogo'
import { useTickets } from '../../hooks/useTickets'
import { useToast } from '../../hooks/useToast'
import { contarCategorias } from '../../utils/catalogo'
import { categoriasConAbiertos } from '../../utils/conteos'
import { exportarCatalogo } from '../../utils/exportarCatalogo'
import '../../components/ui/estadoVacio.css'
import './catalogo.css'

function CategoriasPage() {
  const navigate = useNavigate()
  const { categorias: catalogo, prioridades, cambiarEstadoCategoria } = useCatalogo()
  const { tickets } = useTickets()
  const categorias = categoriasConAbiertos(catalogo, tickets)
  const { exito, error } = useToast()

  const [busqueda, setBusqueda] = useState('')
  const [soloActivas, setSoloActivas] = useState(true)
  const [prioridad, setPrioridad] = useState('todas')

  const [porDesactivar, setPorDesactivar] = useState(null)

  const { activas, subcategorias } = contarCategorias(categorias)
  const filtrosActivos = [busqueda.trim() !== '', soloActivas, prioridad !== 'todas'].filter(Boolean).length

  function limpiarFiltros() {
    setBusqueda('')
    setSoloActivas(false)
    setPrioridad('todas')
  }

  function cambiarEstado(fila, activar) {
    if (!activar && fila.ticketsAbiertos > 0) {
      setPorDesactivar(fila)
      return
    }
    aplicarEstado(fila, activar)
  }

  async function aplicarEstado(fila, activar) {
    setPorDesactivar(null)
    const resultado = await cambiarEstadoCategoria(fila.id, activar)
    if (!resultado.ok) {
      error(resultado.mensaje)
      return
    }
    exito(`${fila.esCategoria ? 'Categoría' : 'Subcategoría'} “${fila.nombre}” ${activar ? 'activada' : 'desactivada'}.`)
  }

  function exportar() {
    exportarCatalogo(categorias, prioridades)
    exito('Exportamos el catálogo a un archivo CSV.')
  }

  if (categorias.length === 0) {
    return (
      <div className="categorias-page">
        <div className="estado-vacio">
          <span className="estado-vacio__icono" aria-hidden="true" />
          <h1>Aún no hay categorías de servicio</h1>
          <p>
            Crea la primera categoría para que la comunidad pueda registrar tickets. Puedes empezar con
            Audiovisuales y Redes.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/supervisor/categorias/nueva')}>
            Crear primera categoría
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="categorias-page">

      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Categorías de servicio</h1>
          <p className="page-subtitle">
            {activas} categorías activas · {subcategorias} subcategorías · la prioridad por defecto se aplica a cada ticket nuevo.
          </p>
        </div>

        <div className="page-actions">
          <button className="btn btn-secondary" onClick={exportar}>Exportar catálogo</button>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/supervisor/categorias/nueva')}
          >
            Nueva categoría
          </button>
        </div>
      </div>

      <div className="filtros-bar">
        <div className="filtros-izquierda">
          <input
            type="search"
            className="filtro-buscador"
            placeholder="Buscar categoría o subcategoría"
            aria-label="Buscar categoría o subcategoría"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />

          <button
            className={soloActivas ? 'filtro-chip' : 'filtro-chip filtro-chip--apagado'}
            aria-pressed={soloActivas}
            onClick={() => setSoloActivas(!soloActivas)}
          >
            Solo activas {soloActivas && <span className="chip-x">×</span>}
          </button>

          <select
            className="filtro-select"
            aria-label="Filtrar por prioridad"
            value={prioridad}
            onChange={(e) => setPrioridad(e.target.value)}
          >
            <option value="todas">Prioridad: todas</option>
            {prioridades.map((p) => (
              <option key={p.id} value={p.id}>{p.nombre}</option>
            ))}
          </select>
        </div>

        <div className="filtros-derecha">
          <span className="filtros-info">
            Filtros activos: {filtrosActivos} · <button className="btn-limpiar" onClick={limpiarFiltros}>Limpiar</button>
          </span>
        </div>
      </div>

      <TablaCategoria
        categorias={categorias}
        busqueda={busqueda}
        soloActivas={soloActivas}
        prioridad={prioridad}
        onEditar={(id) => navigate(`/supervisor/categorias/${id}`)}
        onCambiarEstado={cambiarEstado}
      />

      <ConfirmDialog
        abierto={porDesactivar !== null}
        titulo={`¿Desactivar “${porDesactivar ? porDesactivar.nombre : ''}”?`}
        textoConfirmar="Desactivar"
        destructivo
        onConfirmar={() => aplicarEstado(porDesactivar, false)}
        onCancelar={() => setPorDesactivar(null)}
      >
        Tiene {porDesactivar ? porDesactivar.ticketsAbiertos : 0} tickets en curso. Seguirán su atención hasta
        cerrarse, pero ya no se podrán registrar tickets nuevos en esta{' '}
        {porDesactivar && porDesactivar.esCategoria ? 'categoría' : 'subcategoría'}.
      </ConfirmDialog>
    </div>
  )
}

export default CategoriasPage
