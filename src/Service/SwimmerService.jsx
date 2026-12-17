
import { environment } from '../environments/environment';

class SwimmerService {
    apiUrl = `${environment.api}/api/swimmers`;

    // Obtener todos los nadadores
    async getSwimmers() {
        const response = await fetch(this.apiUrl);

        if (!response.ok) {
            throw new Error(
                "Error al obtener nadadores: " + response.statusText
            );
        }

        return response.json();
    }

    // Obtener un nadador por ID
    async getSwimmer(id) {
        const response = await fetch(`${this.apiUrl}/${id}`);

        if (!response.ok) {
            throw new Error(
                "Error al obtener nadador: " + response.statusText
            );
        }

        return response.json();
    }

    // Obtener nadadores por club
    async getSwimmersByClub() {
        const clubName = "C.N. Montilla";

        const response = await fetch(
            `${this.apiUrl}/club/${encodeURIComponent(clubName)}`
        );

        if (!response.ok) {
            throw new Error(
                "Error al obtener nadadores: " + response.statusText
            );
        }

        return response.json();
    }
}

const swimmerService = new SwimmerService();

export default swimmerService;
