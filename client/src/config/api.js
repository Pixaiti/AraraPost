export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "");

export function salvarToken(token) {
    try {
        if (token) {
            localStorage.setItem("token", token);
        } else {
            localStorage.removeItem("token");
        }
    } catch (_) { /* localStorage indisponível */ }
}

export function apiFetch(rota, opcoes = {}) {
    let token = null;
    try {
        token = localStorage.getItem("token");
    } catch (_) { /* localStorage indisponível */ }

    const headers = new Headers(opcoes.headers || {});
    if (token && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    return fetch(`${API_URL}${rota}`, {
        ...opcoes,
        headers,
        credentials: "include",
    });
}