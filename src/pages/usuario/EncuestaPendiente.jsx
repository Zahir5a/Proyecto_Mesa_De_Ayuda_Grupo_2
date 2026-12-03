import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useTickets } from '../../hooks/useTickets'
import { esperaEncuesta, ticketsDeUsuario } from '../../utils/tickets'
import '../../components/ui/estadoVacio.css'

function EncuestaPendiente() {
    const { usuario } = useAuth()
    const { tickets } = useTickets()
    const pendientes = ticketsDeUsuario(tickets, usuario.id)
        .filter(esperaEncuesta)
        .sort((a, b) => new Date(a.cerradoEn) - new Date(b.cerradoEn))

    if (pendientes.length > 0) return <Navigate to={`/usuario/encuesta/${pendientes[0].codigo}`} replace />

    return (
        <div className="estado-vacio">
            <span className="estado-vacio__icono" aria-hidden="true" />
            <h1>No tienes encuestas pendientes</h1>
            <p>Cuando se cierre uno de tus tickets te pediremos calificar la atención.</p>
            <Link to="/usuario/encuestas" className="boton boton--primario">Ver mis encuestas</Link>
        </div>
    )
}

export default EncuestaPendiente
