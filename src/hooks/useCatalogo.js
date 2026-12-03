import { useContext } from 'react'
import { CatalogoContext } from '../context/catalogo-context'

export function useCatalogo() {
    const contexto = useContext(CatalogoContext)
    if (!contexto) {
        throw new Error('useCatalogo debe usarse dentro de <CatalogoProvider>')
    }
    return contexto
}
