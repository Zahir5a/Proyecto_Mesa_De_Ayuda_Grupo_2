import { nombreEstado } from '../../data/tickets'
import { useCatalogo } from '../../hooks/useCatalogo'
import { nombrePrioridad } from '../../utils/catalogo'
import './etiqueta.css'

function Etiqueta({ tipo, valor }) {
    const { prioridades } = useCatalogo()
    const texto = tipo === 'prioridad' ? nombrePrioridad(prioridades, valor) : nombreEstado(valor)
    return <span className={`etiqueta etiqueta--${tipo}-${valor}`}>{texto}</span>
}

export default Etiqueta
