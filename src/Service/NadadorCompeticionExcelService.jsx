import { environment } from "../environments/environment";
class NadadorCompeticionExcelService {
    apiUrl = `${environment.api}/api/nadadores-competicion`;

    async getAll() {
        const res = await fetch(this.apiUrl);
        if (!res.ok) throw new Error("Error al obtener relaciones");
        return res.json();
    }

    async getByCompeticion(competicionId) {
        const res = await fetch(`${this.apiUrl}/competicion/${competicionId}`);
        if (!res.ok) throw new Error("Error al obtener nadadores");
        return res.json();
    }

    async getByNadador(nadadorId) {
        const res = await fetch(`${this.apiUrl}/nadador/${nadadorId}`);
        if (!res.ok) throw new Error("Error al obtener competiciones");
        return res.json();
    }

    async create(data) {
        console.log(data);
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
    async update(id, data) {
        const res = await fetch(`${this.apiUrl}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error("Error al actualizar relación");
        return res.json();
    }

}

export default new NadadorCompeticionExcelService();
