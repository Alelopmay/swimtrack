import { environment } from "../environments/environment";
class MeetService {
    apiUrl = `${environment.api}/api/meets`;

    async getAllMeets() {
        const response = await fetch(this.apiUrl);
        if (!response.ok) {
            throw new Error("Error al obtener competiciones");
        }
        return response.json();
    }

    async getFullMeet(id) {
        const response = await fetch(`${this.apiUrl}/meet/${id}/full`);
        if (!response.ok) throw new Error("Error obteniendo meet");

        const rows = await response.json();
        if (!rows || rows.length === 0) return null;

        const meet = {
            id: rows[0][0],
            name: rows[0][1],
            city: rows[0][2],
            startDate: rows[0][3],
            endDate: rows[0][4],
            poolType: rows[0][5]
        };

        const eventsMap = {};
        const clubsMap = {};

        rows.forEach(r => {
            const eventId = r[6];
            const clubId = r[19];

            // EVENTO
            if (!eventsMap[eventId]) {
                eventsMap[eventId] = {
                    eventId,
                    distance: r[8],
                    stroke: r[10],
                    gender: r[11],
                    round: r[12],
                    results: []
                };
            }

            // RESULTADO
            if (r[13]) {
                eventsMap[eventId].results.push({
                    swimmerId: r[13],
                    firstname: r[15],
                    lastname: r[16],
                    time: r[24],          // ✅ TIEMPO
                    lane: r[25],          // ✅ CALLE
                    heat: r[26],          // ✅ SERIE
                    rank: r[27],          // ✅ POSICIÓN
                    dsq: r[28],           // ✅ DESCALIFICADO
                    entryCourse: r[29],   // ✅ COURSE
                    clubName: r[21]       // ✅ CLUB
                });
            }

            // CLUBS
            if (clubId && !clubsMap[clubId]) {
                clubsMap[clubId] = {
                    clubId,
                    clubName: r[21],
                    swimmerCount: 0
                };
            }

            if (clubId) clubsMap[clubId].swimmerCount++;
        });

        return {
            meet,
            events: Object.values(eventsMap),
            clubs: Object.values(clubsMap)
        };
    }

}

const meetService = new MeetService();
export default meetService;
