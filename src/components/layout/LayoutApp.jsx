import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { useCatalogo } from '../../hooks/useCatalogo'
import { useEncuestas } from '../../hooks/useEncuestas'
import { useTickets } from '../../hooks/useTickets'
import { CONTACTO } from '../../data/contenidoPublico'
import { ETIQUETA_ROL, MENU_POR_ROL, rutaInicio } from '../../data/navegacion'
import { encuestasDeUsuario } from '../../utils/encuestas'
import { resumenDeCola, resumenDeTecnico, resumenDeTickets } from '../../utils/tickets'
import Avatar from '../ui/Avatar'
import BuscadorTicket from './BuscadorTicket'
import './app.css'

function LayoutApp() {
    const { usuario, cerrarSesion } = useAuth()
    const { info } = useToast()
    const menu = MENU_POR_ROL[usuario.rol]
    const inicio = rutaInicio(usuario.rol)
    const catalogo = useCatalogo()
    const { tickets, estado: estadoTickets, recargar } = useTickets()
    const { encuestas, estado: estadoEncuestas, recargar: recargarEncuestas } = useEncuestas()
    const estados = [catalogo.estado, estadoTickets, estadoEncuestas]
    const fallido = estados.includes('error')
    const listo = estados.every((e) => e === 'listo')
    const resumen = {
        ...(usuario.rol === 'usuario'
            ? { ...resumenDeTickets(tickets, usuario.id), encuestasRespondidas: encuestasDeUsuario(encuestas, usuario.id).length }
            : {}),
        ...(usuario.rol === 'tecnico' ? resumenDeTecnico(tickets, usuario.id) : {}),
        ...(usuario.rol === 'supervisor' ? { ...resumenDeCola(tickets), bandejas: catalogo.tecnicos.length } : {}),
        categorias: catalogo.categorias.length,
        ambientes: catalogo.ambientes.length,
    }
    async function reintentar() {
        try {
            await Promise.all([catalogo.recargar(), recargar(), recargarEncuestas()])
        } catch {
            info('Seguimos sin conexión con el servidor.')
        }
    }

    function salir() {
        cerrarSesion()
        info('Cerraste sesión.')
    }

    return (
        <div className={'app app--' + usuario.rol}>
            <header className="app__cabecera">
                <Link className="app__marca" to={inicio}>
                    <span className="app__logo" aria-hidden="true" />
                    Mesa de Ayuda
                </Link>
                <BuscadorTicket />
                <span className="app__insignia">
                    {menu.insignia.etiqueta}
                    <strong>{resumen[menu.insignia.clave] ?? 0}</strong>
                </span>
                <div className="app__usuario">
                    <div className="app__usuario-datos">
                        <strong>{usuario.nombres} {usuario.apellidos}</strong>
                        <span>{ETIQUETA_ROL[usuario.rol]}</span>
                    </div>
                    <Avatar usuario={usuario} />
                </div>
            </header>

            <div className="app__cuerpo">
                <aside className="app__lateral">
                    <nav aria-label="Menú principal">
                        <p className="app__seccion">{menu.titulo}</p>
                        {menu.items.map((item) => (
                            <NavLink key={item.ruta} to={item.ruta} end={item.ruta === inicio}>
                                <span>{item.etiqueta}</span>
                                {item.contador && <span className="app__contador">{resumen[item.contador] ?? 0}</span>}
                            </NavLink>
                        ))}
                    </nav>
                    <div className="app__lateral-pie">
                        <NavLink to="/cuenta">Mi cuenta</NavLink>
                        <button type="button" onClick={salir}>Cerrar sesión</button>
                    </div>
                </aside>

                <div className="app__columna">
                    <main className="app__contenido">
                        {listo && <Outlet />}
                        {!listo && !fallido && <p className="texto-aux">Cargando información…</p>}
                        {fallido && (
                            <div className="alerta-error" role="alert">
                                <p>No pudimos conectar con el servidor de la mesa de ayuda.</p>
                                <button type="button" className="boton boton--terciario" onClick={reintentar}>Reintentar</button>
                            </div>
                        )}
                    </main>
                    <footer className="app__pie">
                        <span>Mesa de Ayuda de Servicios del Campus · Universidad de Lima</span>
                        <span>{CONTACTO.correo} · anexo {CONTACTO.anexo} · Términos · Privacidad</span>
                    </footer>
                </div>
            </div>
        </div>
    )
}

export default LayoutApp
