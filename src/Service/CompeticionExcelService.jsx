import { environment } from "../environments/environment";
class CompeticionExcelService {
    apiUrl = `${environment.api}/api/competiciones`;

    async getAll() {
        const res = await fetch(this.apiUrl);
        if (!res.ok) throw new Error("Error al obtener competiciones");
        return res.json();
    }

    async getById(id) {
        const res = await fetch(`${this.apiUrl}/${id}`);
        if (!res.ok) throw new Error("Competición no encontrada");
        return res.json();
    }

    async create(data) {
        console.log(data);
        const res = await fetch(this.apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });

        if (!res.ok) throw new Error("Error al crear relación");
        return res.json();
    }

    async update(id, data) {
        const res = await fetch(`${this.apiUrl}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("Error al actualizar competición");
        return res.json();
    }

    async delete(id) {
        const res = await fetch(`${this.apiUrl}/${id}`, {
            method: "DELETE",
        });
        if (!res.ok) throw new Error("Error al borrar competición");
    }

    /* =========================
       🔥 INFO COMPLETA (SQL NATIVA)
    ========================== */
    async getNadadoresCompletos(competicionId) {
        const res = await fetch(
            `${this.apiUrl}/${competicionId}/full-info`
        );

        if (!res.ok) {
            throw new Error("Error al obtener info completa");
        }

        const raw = await res.json();

        const mapa = {};

        let competicion = null;

        raw.forEach(row => {
            const [
                compId,
                compNombre,
                compFecha,
                relacionId,
                participa,
                nadadorId,
                nombre,
                sexo,
                tipoLicencia,
                fechaNacimiento,
                _pruebaId,
                pruebaNombre,
            ] = row;

            // 🔥 Guardamos la competición UNA sola vez
            if (!competicion) {
                competicion = {
                    id: compId,
                    nombre: compNombre,
                    fecha: compFecha,
                };
            }

            if (!mapa[relacionId]) {
                mapa[relacionId] = {
                    id: relacionId,
                    nadadorId,
                    nombre,
                    sexo,
                    tipoLicencia,
                    fechaNacimiento: new Date(fechaNacimiento).getTime().toString(),
                    participa: !!participa,
                    pruebas: [],
                };
            }

            if (pruebaNombre && !mapa[relacionId].pruebas.includes(pruebaNombre)) {
                mapa[relacionId].pruebas.push(pruebaNombre);
            }
        });

        return {
            competicion,
            nadadores: Object.values(mapa),
        };
    }

}

export default new CompeticionExcelService();
