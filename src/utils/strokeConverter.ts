// src/utils/strokeConverter.ts

export type Stroke =
    | "FREESTYLE"
    | "BACKSTROKE"
    | "BREASTSTROKE"
    | "BUTTERFLY"
    | "MEDLEY"
    | string;

/**
 * Convierte el código de estilo LENEX a texto en español
 */
export const convertStroke = (stroke: Stroke): string => {
    switch (stroke) {
        case "FREESTYLE":
            return "Libre";
        case "BACKSTROKE":
            return "Espalda";
        case "BREASTSTROKE":
            return "Braza";
        case "BUTTERFLY":
            return "Mariposa";
        case "MEDLEY":
            return "Estilos";
        default:
            return stroke;
    }
};
