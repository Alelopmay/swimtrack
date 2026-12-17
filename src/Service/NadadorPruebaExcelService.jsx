import { environment } from '../environments/environment';

class NadadorPruebaExcelService {
    apiUrl = `${environment.api}/api/nadadores-pruebas`;

    async getAll() {
        const res = await fetch(this.apiUrl);
        if (!res.ok) throw new Error("Error al obtener relaciones");
        return res.json();
    }

    async getByNadador(nadadorId) {
        const res = await fetch(`${this.apiUrl}/nadador/${nadadorId}`);
        if (!res.ok) throw new Error("Error al obtener pruebas");
        return res.json();
    }

    async getByPrueba(pruebaId) {
        const res = await fetch(`${this.apiUrl}/prueba/${pruebaId}`);
        if (!res.ok) throw new Error("Error al obtener nadadores");
        return res.json();
    }

    async create(data) {
        const res = await fetch(this.apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        if (!res.ok) throw new Error("Error al crear relación");
        return res.json();
    }

    async delete(id) {
        const res = await fetch(`${this.apiUrl}/${id}`, {
            method: "DELETE"
        });

        if (!res.ok) throw new Error("Error al borrar relación");
    }

    // ✅ AQUÍ ESTÁ LA CLAVE
    async deleteByNadadorAndPrueba(nadadorId, pruebaId) {
        const res = await fetch(
            `${this.apiUrl}?nadadorId=${nadadorId}&pruebaId=${pruebaId}`,
            { method: "DELETE" }
        );

        if (!res.ok) throw new Error("Error al borrar relación");
    }
}

export default new NadadorPruebaExcelService();
