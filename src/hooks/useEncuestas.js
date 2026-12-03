import { useContext } from 'react'
import { EncuestaContext } from '../context/encuesta-context'

export function useEncuestas() {
    const contexto = useContext(EncuestaContext)
    if (!contexto) {
        throw new Error('useEncuestas debe usarse dentro de <EncuestaProvider>')
    }
    return contexto
}
