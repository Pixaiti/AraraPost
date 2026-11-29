import { createContext, useContext, useState, useEffect } from "react";
import { apiFetch } from "../config/api";

const UsuarioContext = createContext(null);

export function UsuarioProvider({ children }) {
    const [usuario, setUsuario] = useState(null);

    useEffect(() => {
        apiFetch("/api/usuarios/me")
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