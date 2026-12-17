// src/Service/EventService.ts
import { environment } from "../environments/environment";
class EventService {
    apiUrl = `${environment.api}/events`;

    async getEventsBySwimmer(swimmerId) {
        const response = await fetch(`${this.apiUrl}/full/${swimmerId}`);
        if (!response.ok) throw new Error("Error al obtener pruebas del nadador");
        const raw = await response.json();

        return raw.map(r => ({
            id: Number(r.resultId ?? r.result_id),
            swimmerId: Number(r.swimmerId ?? r.swimmer_id),
            eventId: Number(r.eventId ?? r.event_id),
            meetId: Number(r.meetId ?? r.meet_id),

            eventName: r.eventName ?? (r.distance ? `${r.distance}m ${r.stroke}` : undefined),
            distance: r.distance ? Number(r.distance) : undefined,
            stroke: r.stroke,

            time: r.time ?? r.swimtime,
            place: r.place ?? r.rank,
            lane: r.lane,

            meetName: r.meetName ?? r.meet_name,
            meetDate: r.startDate ?? r.start_date,

            firstname: r.firstname,
            lastname: r.lastname,

            raw: r
        }));
    }

    async getAllTypes() {
        const res = await fetch(`${this.apiUrl}/types`);
        if (!res.ok) throw new Error("Error obteniendo tipos de prueba");
        return res.json();
    }
    async getSwimmersByEvent(distance, stroke, poolType, gender) {

        const params = new URLSearchParams({
            distance: String(distance),
            stroke: String(stroke),
            pool: String(poolType),
            gender: String(gender)
        }).toString();

        const url = `${this.apiUrl}/swimmers?${params}`;

        const response = await fetch(url);
        if (!response.ok) throw new Error("No se pudieron cargar los nadadores");

        return await response.json();
    }

}
 




const eventService = new EventService();
export default eventService;
