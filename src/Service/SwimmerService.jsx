class SwimmerService {
    apiUrl = "http://localhost:8080/api/swimmers";

    // Obtener todos los nadadores
    async getSwimmers() {
        const response = await fetch(this.apiUrl);

        if (!response.ok) {
            throw new Error("Error al obtener nadadores: " + response.statusText);
        }

        return response.json();
    }

    // Obtener un nadador por ID
    async getSwimmer(id) {
        const response = await fetch(`${this.apiUrl}/${id}`);

        if (!response.ok) {
            throw new Error("Error al obtener nadador: " + response.statusText);
        }

        return response.json();
    }
    async getSwimmersByClub() {
        const clubName = "C.N. Montilla";  // <-- nombre exacto de la BD

        const response = await fetch(
            `${this.apiUrl}/club/${encodeURIComponent(clubName)}`
        );

        if (!response.ok) {
            throw new Error("Error al obtener nadadores: " + response.statusText);
        }

        return response.json();
    }

    
}

// 👉 Exportamos instancia única
const swimmerService = new SwimmerService();
export default swimmerService;
