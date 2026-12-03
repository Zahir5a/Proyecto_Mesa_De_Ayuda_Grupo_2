import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useFormulario } from '../../hooks/useFormulario'
import { useToast } from '../../hooks/useToast'
import { useCatalogo } from '../../hooks/useCatalogo'
import { useTickets } from '../../hooks/useTickets'
import { nombreDeCategoria } from '../../utils/catalogo'
import { encuestaPendiente, resumenDeCola, resumenDeTecnico, resumenDeTickets } from '../../utils/tickets'
import { ETIQUETA_ROL } from '../../data/navegacion'
import { formatearFecha } from '../../utils/formato'
import { validarTelefono } from '../../utils/validaciones'
import Avatar from '../../components/ui/Avatar'
import Campo from '../../components/ui/Campo'
import CambiarPassword from './CambiarPassword'
import './cuenta.css'

function validar(v) {
    const errores = {}
    if (!v.nombres.trim()) errores.nombres = 'Los nombres son obligatorios.'
    if (!v.apellidos.trim()) errores.apellidos = 'Los apellidos son obligatorios.'
    const errorTelefono = validarTelefono(v.telefono)
    if (errorTelefono) errores.telefono = errorTelefono
    if (!v.unidad) errores.unidad = 'Selecciona tu unidad o carrera.'
    return errores
}

function filasResumen(usuario, r) {
    if (usuario.rol === 'tecnico') {
        return [['Asignados', r.asignados ?? 0], ['En atención', r.enAtencion ?? 0]]
    }
    if (usuario.rol === 'supervisor') {
        return [['Cola sin asignar', r.colaSinAsignar ?? 0], ['Usuarios', r.usuarios ?? 0]]
    }
    return [['Tickets reportados', r.ticketsReportados ?? 0], ['Abiertos ahora', r.ticketsAbiertos ?? 0]]
}

function resumenDe(usuario, tickets, totalUsuarios) {
    if (usuario.rol === 'tecnico') {
        return resumenDeTecnico(tickets, usuario.id)
    }
    if (usuario.rol === 'supervisor') {
        return { ...resumenDeCola(tickets), usuarios: totalUsuarios }
    }
    return resumenDeTickets(tickets, usuario.id)
}

function MiCuenta() {
    const { usuario, actualizarPerfil, obtenerUnidades, listarUsuarios } = useAuth()
    const { exito, error } = useToast()
    const [unidades, setUnidades] = useState([])
    const [totalUsuarios, setTotalUsuarios] = useState(0)
    const [guardando, setGuardando] = useState(false)
    const esSupervisor = usuario.rol === 'supervisor'

    useEffect(() => {
        const cargar = async () => {
            const lista = await obtenerUnidades().catch(() => [])
            setUnidades(lista)
        }
        cargar()
    }, [obtenerUnidades])

    useEffect(() => {
        if (!esSupervisor) return

        const contar = async () => {
            const lista = await listarUsuarios().catch(() => [])
            setTotalUsuarios(lista.length)
        }
        contar()
    }, [esSupervisor, listarUsuarios])
    const catalogo = useCatalogo()
    const ambientes = catalogo.ambientes.map((a) => ({ valor: a.codigo, etiqueta: a.codigo }))
    const form = useFormulario(
        {
            nombres: usuario.nombres,
            apellidos: usuario.apellidos,
            telefono: usuario.telefono,
            unidad: usuario.unidad,
            ambienteHabitual: usuario.ambienteHabitual || '',
        },
        validar
    )
    const { tickets } = useTickets()
    const esUsuario = usuario.rol === 'usuario'
    const resumen = resumenDe(usuario, tickets, totalUsuarios)
    const encuesta = esUsuario ? encuestaPendiente(tickets, usuario.id) : null
    const rol = ETIQUETA_ROL[usuario.rol]

    async function guardar(e) {
        e.preventDefault()
        if (form.validarTodo() > 0) return

        const v = form.valores
        setGuardando(true)
        const resultado = await actualizarPerfil({
            nombres: v.nombres.trim(),
            apellidos: v.apellidos.trim(),
            telefono: v.telefono,
            unidad: v.unidad,
            ambienteHabitual: v.ambienteHabitual,
        })
        setGuardando(false)

        if (resultado.ok) exito('Guardamos los cambios de tu cuenta.')
        else error(resultado.mensaje)
    }

    function descartar() {
        form.establecer('nombres', usuario.nombres)
        form.establecer('apellidos', usuario.apellidos)
        form.establecer('telefono', usuario.telefono)
        form.establecer('unidad', usuario.unidad)
        form.establecer('ambienteHabitual', usuario.ambienteHabitual || '')
    }

    return (
        <div>
            <h1>Mi cuenta</h1>
            <p className="texto-aux cuenta__subtitulo">
                Tus datos se usan para contactarte durante la atención de un ticket.
            </p>

            <div className="cuenta">
                <div className="tarjeta tarjeta--formulario cuenta__principal">
                    <h2>Datos personales</h2>
                    <form className="formulario formulario__rejilla" onSubmit={guardar} noValidate>
                        <Campo etiqueta="Nombres" {...form.campo('nombres')} />
                        <Campo etiqueta="Apellidos" {...form.campo('apellidos')} />
                        <Campo etiqueta="Correo institucional" value={usuario.correo}
                            ayuda="No editable." readOnly disabled />
                        <Campo etiqueta="Teléfono" tipo="tel" {...form.campo('telefono')} />
                        <Campo etiqueta="Unidad o carrera" tipo="select" placeholder="Selecciona…"
                            opciones={unidades} {...form.campo('unidad')} />
                        <Campo etiqueta="Ambiente habitual" tipo="select" placeholder="Selecciona…"
                            opciones={ambientes} {...form.campo('ambienteHabitual')} />

                        {usuario.especialidades && usuario.especialidades.length > 0 && (
                            <div className="formulario__ancho">
                                <span className="campo__etiqueta">Especialidad declarada</span>
                                <ul className="lista-chips">
                                    {usuario.especialidades.map((id) => (
                                        <li key={id} className="chip chip--estatico">{nombreDeCategoria(catalogo.categorias, id)}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div className="formulario__ancho formulario__acciones">
                            <button type="submit" className="boton boton--primario" disabled={guardando}>
                                {guardando ? 'Guardando…' : 'Guardar cambios'}
                            </button>
                            <button type="button" className="boton boton--terciario" onClick={descartar}>Descartar</button>
                        </div>
                    </form>

                    <hr className="cuenta__separador" />
                    <CambiarPassword />
                </div>

                <aside className="cuenta__lateral">
                    <div className="tarjeta cuenta__perfil">
                        <Avatar usuario={usuario} grande />
                        <strong>{usuario.nombres} {usuario.apellidos}</strong>
                        <span className="texto-aux">
                            {rol}
                            {usuario.rol === 'usuario' && usuario.vinculo === 'alumno' && ' · alumno/a'}
                            {usuario.rol === 'usuario' && usuario.vinculo === 'docente' && ' · docente'}
                            {usuario.rol === 'usuario' && usuario.vinculo === 'administrativo' && ' · administrativo'}
                        </span>
                        <dl className="cuenta__datos">
                            {filasResumen(usuario, resumen).map(([nombre, valor]) => (
                                <div key={nombre}>
                                    <dt>{nombre}</dt>
                                    <dd>{valor}</dd>
                                </div>
                            ))}
                            <div>
                                <dt>Cuenta creada</dt>
                                <dd>{formatearFecha(usuario.createdAt)}</dd>
                            </div>
                        </dl>
                    </div>

                    {encuesta && (
                        <div className="cuenta__encuesta">
                            <strong>Encuesta pendiente</strong>
                            <p>
                                El ticket {encuesta.codigo} se cerró el {formatearFecha(encuesta.cerradoEn)}. Califica la
                                atención antes del {formatearFecha(encuesta.limite)}.
                            </p>
                            <Link to={`/usuario/encuesta/${encuesta.codigo}`} className="boton boton--aviso">Responder encuesta</Link>
                        </div>
                    )}
                </aside>
            </div>
        </div>
    )
}

export default MiCuenta
