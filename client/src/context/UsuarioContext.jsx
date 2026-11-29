import { createContext, useContext, useState, useEffect } from "react";

const UsuarioContext = createContext(null);

export function UsuarioProvider({ children }) {
    const [usuario, setUsuario] = useState(null);

    useEffect(() => {
        fetch(process.env.API_PUBLIC_URL || "http://localhost:3000/api/usuarios/me", { credentials: "include" })
            .then((res) => (res.ok ? res.json() : null))
            .then((dados) => setUsuario(dados?.usuario ?? null))
            .catch(() => setUsuario(null));
    }, []);

    return (
        <UsuarioContext.Provider value={{ usuario, setUsuario }}>
            {children}
        </UsuarioContext.Provider>
    );
}

export function useUsuario() {
    return useContext(UsuarioContext);
}