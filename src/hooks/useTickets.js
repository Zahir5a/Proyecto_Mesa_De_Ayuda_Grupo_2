import { useContext } from 'react'
import { TicketContext } from '../context/ticket-context'

export function useTickets() {
    const contexto = useContext(TicketContext)
    if (!contexto) {
        throw new Error('useTickets debe usarse dentro de <TicketProvider>')
    }
    return contexto
}
