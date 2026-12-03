import { useContext } from 'react'
import { InvitacionContext } from '../context/invitacion-context'

export function useInvitaciones() {
    const contexto = useContext(InvitacionContext)
    if (!contexto) {
        throw new Error('useInvitaciones debe usarse dentro de <InvitacionProvider>')
    }
    return contexto
}
