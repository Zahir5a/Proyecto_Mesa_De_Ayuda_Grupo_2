import { Link } from 'react-router-dom'
import { CONTACTO } from '../../data/contenidoPublico'
import { useCatalogo } from '../../hooks/useCatalogo'
import './publico.css'

function textoTiempos(prioridades) {
    if (prioridades.length === 0) return 'Consultando los tiempos de atención…'
    return prioridades.map((p, i) => (i === 0 ? p.nombre : p.nombre.toLowerCase()) + ' ' + p.horas + ' h').join(' · ') + ' hábiles.'
}

const TARJETAS = [
    {
        titulo: 'Qué se reporta',
        texto: 'Audiovisuales, climatización, redes, mobiliario, eléctrico, limpieza y cerraduras.',
    },
    {
        titulo: 'Cómo se prioriza',
        texto: 'Crítica, alta, media y baja según el impacto en clases y en la seguridad.',
    },
    { titulo: 'Tiempo de atención', texto: null },
    {
        titulo: 'Emergencias',
        texto: 'Fugas de agua o riesgo eléctrico: llama al anexo ' + CONTACTO.anexoEmergencias + ' y registra el ticket después.',
        destacada: true,
    },
]

function Landing() {
    const { prioridades } = useCatalogo()

    return (
        <div>
            <section className="tarjeta hero">
                <div className="hero__texto">
                    <p className="etiqueta-acento">Infraestructura y servicios del campus</p>
                    <h1 className="hero__titulo">Reporta una falla del campus y sigue su atención en un solo lugar</h1>
                    <p className="texto-aux">
                        Proyectores, aire acondicionado, red, mobiliario, electricidad, limpieza y accesos. Registra el
                        ticket con el ambiente y la categoría; el supervisor lo prioriza y lo asigna a un técnico el
                        mismo día.
                    </p>
                    <div className="formulario__acciones">
                        <Link to="/usuario/nuevo-ticket" className="boton boton--primario">Registrar un ticket</Link>
                        <Link to="/como-reportar" className="boton">Ver cómo reportar</Link>
                    </div>
                </div>
                <div className="hero__imagen" role="img" aria-label="Espacio reservado para la foto de un técnico atendiendo un aula">
                    [ foto: técnico atendiendo un aula ]
                </div>
            </section>

            <section className="info-tarjetas" aria-label="Información del servicio">
                {TARJETAS.map((t) => (
                    <article key={t.titulo} className={t.destacada ? 'tarjeta info-tarjeta info-tarjeta--destacada' : 'tarjeta info-tarjeta'}>
                        <h2>{t.titulo}</h2>
                        <p className="texto-aux">{t.texto ?? textoTiempos(prioridades)}</p>
                    </article>
                ))}
            </section>
        </div>
    )
}

export default Landing
