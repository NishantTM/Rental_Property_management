const API_BASE = "http://127.0.0.1:8000/api";

window.API = {
    getAccess() {
        return localStorage.getItem("access_token");
    },

    async login(username, password) {
        const res = await fetch(`${API_BASE}/token/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
        });
        if (!res.ok) throw new Error("Invalid credentials or server unreachable");
        const data = await res.json();
        localStorage.setItem("access_token", data.access);
        localStorage.setItem("refresh_token", data.refresh);
        return data;
    },

    async refresh() {
        const refresh = localStorage.getItem("refresh_token");
        if (!refresh) throw new Error("No refresh token");
        const res = await fetch(`${API_BASE}/token/refresh/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refresh }),
        });
        if (!res.ok) throw new Error("Session expired");
        const data = await res.json();
        localStorage.setItem("access_token", data.access);
        return data.access;
    },

    async request(path, options = {}) {
        const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
        const token = this.getAccess();
        if (token) headers.Authorization = `Bearer ${token}`;

        let res = await fetch(`${API_BASE}${path}`, {...options, headers });
        if (res.status === 401 && localStorage.getItem("refresh_token")) {
            const newToken = await this.refresh();
            headers.Authorization = `Bearer ${newToken}`;
            res = await fetch(`${API_BASE}${path}`, {...options, headers });
        }
        if (!res.ok) throw new Error(`API error: ${res.status}`);
        return res.json();
    },

    getProfile() { return this.request("/accounts/"); },
    getProperties() { return this.request("/properties/"); },
    createApplication(payload) {
        return this.request("/applications/", { method: "POST", body: JSON.stringify(payload) });
    },
};