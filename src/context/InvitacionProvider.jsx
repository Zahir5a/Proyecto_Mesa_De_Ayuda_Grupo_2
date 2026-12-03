import { InvitacionContext } from './invitacion-context'
import api from '../services/api'

const findOne = async (token) => {
    return await api.get('/invitaciones/' + encodeURIComponent(token))
}

const create = async (invitacion) => {
    return await api.post('/invitaciones', invitacion)
}

const rechazar = async (token) => {
    return await api.put('/invitaciones/' + encodeURIComponent(token), { estado: 'rechazada' })
}

const valor = { findOne, create, rechazar }

function InvitacionProvider({ children }) {
    return (
        <InvitacionContext.Provider value={valor}>
            {children}
        </InvitacionContext.Provider>
    )
}

export default InvitacionProvider
