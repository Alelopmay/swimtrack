
import { environment } from '../environments/environment';

class PruebaExcelService {
    apiUrl = `${environment.api}/api/pruebas`;

    async getAll() {
        const res = await fetch(this.apiUrl);
        if (!res.ok) throw new Error("Error al obtener pruebas");
        return res.json();
    }

    async getById(id) {
        const res = await fetch(`${this.apiUrl}/${id}`);
        if (!res.ok) throw new Error("Prueba no encontrada");
        return res.json();
    }

    async create(prueba) {
        const res = await fetch(this.apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(prueba)
        });
        if (!res.ok) throw new Error("Error al crear prueba");
        return res.json();
    }

    async update(id, prueba) {
        const res = await fetch(`${this.apiUrl}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(prueba)
        });
        if (!res.ok) throw new Error("Error al actualizar prueba");
        return res.json();
    }

    async delete(id) {
        const res = await fetch(`${this.apiUrl}/${id}`, {
            method: "DELETE"
        });
        if (!res.ok) throw new Error("Error al borrar prueba");
    }
}

export default new PruebaExcelService();
