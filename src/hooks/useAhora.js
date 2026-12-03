import { useEffect, useState } from 'react'

export function useAhora() {
    const [ahora, setAhora] = useState(() => Date.now())

    useEffect(() => {
        const reloj = setInterval(() => setAhora(Date.now()), 60000)
        return () => clearInterval(reloj)
    }, [])

    return ahora
}
