import { environment } from '../environments/environment';

class NadadorExcelService {
    apiUrl = `${environment.api}/api/nadadores`;

    async getAll() {
        const res = await fetch(this.apiUrl);
        if (!res.ok) throw new Error("Error al obtener nadadores");
        return res.json();
    }

    async getById(id) {
        const res = await fetch(`${this.apiUrl}/${id}`);
        if (!res.ok) throw new Error("Nadador no encontrado");
        return res.json();
    }

    async create(nadador) {
        const res = await fetch(this.apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(nadador)
        });
        if (!res.ok) throw new Error("Error al crear nadador");
        return res.json();
    }

    async update(id, nadador) {console.log(nadador);
        const res = await fetch(`${this.apiUrl}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(nadador)
        });
        if (!res.ok) throw new Error("Error al actualizar nadador");
        return res.json();
    }

    async delete(id) {
        const res = await fetch(`${this.apiUrl}/${id}`, {
            method: "DELETE"
        });
        if (!res.ok) throw new Error("Error al borrar nadador");
    }
}

export default new NadadorExcelService();
