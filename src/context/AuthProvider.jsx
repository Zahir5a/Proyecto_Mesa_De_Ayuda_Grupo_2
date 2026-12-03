import { useEffect, useState } from 'react'
import { AuthContext } from './auth-context'
import api, { fallo } from '../services/api'

const CLAVE_SESION = 'mda.usuario'

function leerSesion() {
    try {
        const texto = localStorage.getItem(CLAVE_SESION) ?? sessionStorage.getItem(CLAVE_SESION)
        return texto ? JSON.parse(texto) : null
    } catch {
        return null
    }
}

function borrarSesion() {
    localStorage.removeItem(CLAVE_SESION)
    sessionStorage.removeItem(CLAVE_SESION)
}

function guardarSesion(usuario, recordar) {
    borrarSesion()
    const almacen = recordar ? localStorage : sessionStorage
    almacen.setItem(CLAVE_SESION, JSON.stringify(usuario))
}

function sesionRecordada() {
    return localStorage.getItem(CLAVE_SESION) !== null
}

async function correoDisponible(correo) {
    const respuesta = await api.get('/usuarios/disponibilidad?correo=' + encodeURIComponent(correo))
    return respuesta.disponible
}

async function listarUsuarios() {
    return await api.get('/usuarios')
}

async function obtenerUnidades() {
    const unidades = await api.get('/unidades')
    return unidades.map((u) => ({ valor: u.nombre, etiqueta: u.nombre }))
}

function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(() => leerSesion())

    useEffect(() => {
        const sesion = leerSesion()
        if (!sesion) return

        const refrescar = async () => {
            try {
                const actual = await api.get('/usuarios/' + sesion.id)
                if (actual.estado !== 'activo') {
                    borrarSesion()
                    setUsuario(null)
                    return
                }
                guardarSesion(actual, sesionRecordada())
                setUsuario(actual)
            } catch (error) {
                if (error.status === 404) {
                    borrarSesion()
                    setUsuario(null)
                }
            }
        }

        refrescar()
    }, [])

    function abrirSesion(nuevo, recordar) {
        guardarSesion(nuevo, recordar)
        setUsuario(nuevo)
    }

    async function iniciarSesion(correo, password, recordar) {
        try {
            const encontrado = await api.post('/usuarios/login', { correo, password })
            abrirSesion(encontrado, recordar)
            return { ok: true, usuario: encontrado }
        } catch (error) {
            return fallo(error)
        }
    }

    async function registrar(datos) {
        try {
            const creado = await api.post('/usuarios', datos)
            abrirSesion(creado, true)
            return { ok: true, usuario: creado }
        } catch (error) {
            return fallo(error)
        }
    }

    async function activarInvitacion(token, datos) {
        try {
            const creado = await api.post('/invitaciones/' + token + '/aceptacion', datos)
            abrirSesion(creado, true)
            return { ok: true, usuario: creado }
        } catch (error) {
            return fallo(error)
        }
    }

    async function actualizarPerfil(cambios) {
        try {
            const actualizado = await api.put('/usuarios/' + usuario.id, cambios)
            guardarSesion(actualizado, sesionRecordada())
            setUsuario(actualizado)
            return { ok: true, usuario: actualizado }
        } catch (error) {
            return fallo(error)
        }
    }

    async function cambiarPassword(actual, nueva) {
        try {
            await api.put('/usuarios/' + usuario.id + '/password', { actual, nueva })
            return { ok: true }
        } catch (error) {
            return fallo(error)
        }
    }

    async function restablecerPassword(correo, password) {
        try {
            await api.post('/usuarios/recuperacion', { correo, password })
            return { ok: true }
        } catch (error) {
            return fallo(error)
        }
    }

    function cerrarSesion() {
        borrarSesion()
        setUsuario(null)
    }

    const valor = {
        usuario,
        iniciarSesion,
        registrar,
        activarInvitacion,
        actualizarPerfil,
        cambiarPassword,
        restablecerPassword,
        correoDisponible,
        listarUsuarios,
        obtenerUnidades,
        cerrarSesion,
    }

    return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

export default AuthProvider
