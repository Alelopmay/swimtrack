export interface Result {
    id: number;
    swimmerId: number;
    eventId: number;
    meetId: number;

    // Evento
    distance: number;
    stroke: string;
    poolType: "LCM" | "SCM" | null;  // ⭐ ahora sí está

    // Resultado
    time: string;
    rank: number;
    lane: number;

    // Competición
    meetName: string;
    startDate: string;   // ⭐ requerido en gráficos

    // Nadador
    firstname: string;
    lastname: string;
    fullName: string;

    // Permitir extras opcionales
    [key: string]: any;
}
