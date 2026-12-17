import { environment } from '../environments/environment';

class ResultService {
    apiUrl = `${environment.api}/results`;

    // 1) Resultado por ID
    async getResult(resultId) {
        const response = await fetch(`${this.apiUrl}/${resultId}`);
        if (!response.ok) throw new Error("Error al obtener resultado");
        const raw = await response.json();
        return this.mapOne(raw);
    }

    // 2) Resultados por nadador (HQL)
    async getResultsBySwimmer(swimmerId) {
        const response = await fetch(`${this.apiUrl}/swimmer/${swimmerId}`);
        if (!response.ok) throw new Error("Error al obtener resultados");
        const rawList = await response.json();
        return rawList.map(r => this.mapOne(r));
    }

    // 3) Resultados FULL (SQL nativa)
    async getFullResultsBySwimmer(swimmerId) {
        const response = await fetch(`${this.apiUrl}/full/${swimmerId}`);
        if (!response.ok) throw new Error("Error al obtener resultados completos");
        const rawList = await response.json();
        return rawList.map(r => this.mapFull(r));
    }

    // ---------------------------------------------
    // 🔥 MAPPER PARA CONSULTA FULL
    // ---------------------------------------------
    mapFull(r) {
        return {
            id: r.resultId,
            swimmerId: r.swimmerId,
            eventId: r.eventId,
            meetId: r.meetId,
            stroke: r.stroke,
            distance: Number(r.distance),
            time: r.time,
            rank: Number(r.rank),
            lane: Number(r.lane),
            meetName: r.meetName,
            startDate: r.startDate,
            poolType: r.poolType,
            firstname: r.firstname,
            lastname: r.lastname,
            fullName: `${r.firstname} ${r.lastname}`
        };
    }


    // Para versión simple (HQL)
    mapOne(r) {
        return {
            id: r.id,
            swimmerId: r.swimmer?.id,
            eventId: r.event?.id,
            meetId: r.event?.meet?.id,

            stroke: r.event?.stroke,
            distance: r.event?.distance,
            eventName: `${r.event?.distance}m ${r.event?.stroke}`,

            time: r.time,
            place: r.rank,
            lane: r.lane,

            meetName: r.event?.meet?.name,
            meetDate: r.event?.meet?.startDate
        };
    }
    // 4) 🔥 Splits (parciales) por resultado
    async getSplitsByResult(resultId) {
        const response = await fetch(`${this.apiUrl}/${resultId}/splits`);
        if (!response.ok) throw new Error("Error al obtener parciales");

        const rawList = await response.json();

        // Ordenar por distancia numérica por seguridad
        return rawList
            .map(s => ({
                id: s.id,
                distance: Number(s.distance),
                time: s.time
            }))
            .sort((a, b) => a.distance - b.distance);
    }

}

const resultService = new ResultService();
export default resultService;
