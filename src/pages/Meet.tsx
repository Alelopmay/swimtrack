
import { useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { IonPage, IonContent } from "@ionic/react";

import meetService from "../Service/MeetService";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

import "./Meet.css";

/* ================================
   TRADUCCIONES
================================ */

const STROKE_ES: Record<string, string> = {
    // Libre
    FREE: "Libre",
    FREESTYLE: "Libre",
    CRAWL: "Libre",

    // Espalda
    BACK: "Espalda",
    BACKSTROKE: "Espalda",

    // Braza
    BREAST: "Braza",
    BREASTSTROKE: "Braza",

    // Mariposa
    FLY: "Mariposa",
    BUTTERFLY: "Mariposa",

    // Estilos
    MEDLEY: "Estilos",
    IM: "Estilos",
    INDIVIDUALMEDLEY: "Estilos"
};
const GENDER_ES: Record<string, string> = {
    M: "Masculino",
    F: "Femenino"
};

/* ================================
   FUNCIONES AUXILIARES
================================ */

// Comprobar si un nadador está descalificado
const isDisqualified = (r: any) => {
    const dsq = String(r.dsq ?? "").trim().toUpperCase();
    const rank = String(r.rank ?? "").trim().toUpperCase();

    return (
        r.dsq === true ||
        dsq === "TRUE" ||
        dsq === "DQ" ||
        dsq === "1" ||
        rank === "DQ"
    );
};

// Obtener el puesto numérico
const getRank = (r: any) => {
    const rank = Number(r.rank);

    return Number.isFinite(rank) && rank > 0
        ? rank
        : Infinity;
};

// Nombre completo del nadador
const getSwimmerName = (r: any) =>
    `${r.firstname ?? ""} ${r.lastname ?? ""}`.trim();

/* ================================
   COMPONENTE PRINCIPAL
================================ */

const Meet = () => {

    const { id } = useParams<{ id: string }>();

    /* ESTADOS */

    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [eventSearch, setEventSearch] = useState("");
    const [genderFilter, setGenderFilter] = useState("");
    const [onlyWinners, setOnlyWinners] = useState(false);

    /* CARGAR COMPETICIÓN */

    useEffect(() => {

        setLoading(true);

        meetService
            .getFullMeet(Number(id))
            .then(setData)
            .catch((err: any) => {
                console.error("Error cargando competición:", err);
                setData(null);
            })
            .finally(() => setLoading(false));

    }, [id]);

    /* DATOS */

    const events = data?.events ?? [];
    const meet = data?.meet ?? null;

    /* FILTRADO Y ORDENACIÓN */

    const filteredEvents = useMemo(() => {

        return events

            // Filtrar por sexo
            .filter((ev: any) => {
                if (!genderFilter) return true;
                return ev.gender === genderFilter;
            })

            // Filtrar por prueba
            .filter((ev: any) => {

                if (!eventSearch.trim()) return true;

                const prueba =
                    `${ev.distance} ${STROKE_ES[ev.stroke] ?? ev.stroke}`
                        .toLowerCase();

                return prueba.includes(eventSearch.toLowerCase());
            })

            // Procesar resultados
            .map((ev: any) => {

                let results = [...(ev.results ?? [])];

                // Ordenar puestos y dejar los DQ al final
                results.sort((a: any, b: any) => {

                    const dqA = isDisqualified(a);
                    const dqB = isDisqualified(b);

                    if (dqA && !dqB) return 1;
                    if (!dqA && dqB) return -1;

                    return getRank(a) - getRank(b);
                });

                // Mostrar únicamente los ganadores
                if (onlyWinners) {

                    results = results.filter((r: any) =>
                        !isDisqualified(r) && getRank(r) === 1
                    );

                }

                // Buscar nadador o club
                if (search.trim()) {

                    const s = search.toLowerCase();

                    results = results.filter((r: any) => {

                        const text =
                            `${r.firstname ?? ""} ${r.lastname ?? ""} ${r.clubName ?? ""}`
                                .toLowerCase();

                        return text.includes(s);
                    });
                }

                return {
                    ...ev,
                    results
                };

            })

            // Eliminar pruebas sin resultados
            .filter((ev: any) => ev.results.length > 0);

    }, [
        events,
        genderFilter,
        eventSearch,
        search,
        onlyWinners
    ]);

    const hasResults = filteredEvents.length > 0;

    /* ================================
       EXPORTAR PDF
    ================================ */

    const exportPDF = () => {

        const doc = new jsPDF("landscape");

        doc.setFontSize(16);
        doc.text(meet.name ?? "Competición", 14, 15);

        let y = 25;

        filteredEvents.forEach((ev: any) => {

            doc.setFontSize(12);

            doc.text(
                `${ev.distance}m ${STROKE_ES[ev.stroke] ?? ev.stroke} — ${GENDER_ES[ev.gender] ?? ev.gender}`,
                14,
                y
            );

            y += 5;

            autoTable(doc, {

                startY: y,

                head: [[
                    "Pos",
                    "Nadador",
                    "Club",
                    "Tiempo",
                    "Calle",
                    "Serie",
                    "DQ"
                ]],

                body: ev.results.map((r: any) => [

                    isDisqualified(r) ? "DQ" : (r.rank ?? "-"),
                    getSwimmerName(r),
                    r.clubName ?? "-",
                    r.time ?? "-",
                    r.lane ?? "-",
                    r.heat ?? "-",
                    isDisqualified(r) ? "Sí" : "No"

                ]),

                styles: {
                    fontSize: 9
                }

            });

            y = (doc as any).lastAutoTable.finalY + 10;

            // Crear nueva página si no queda espacio
            if (y > 180) {
                doc.addPage();
                y = 20;
            }

        });

        doc.save(`${meet.name ?? "competicion"}.pdf`);
    };

    /* ================================
       EXPORTAR EXCEL
    ================================ */

    const exportExcel = () => {

        const rows: any[] = [];

        filteredEvents.forEach((ev: any) => {

            ev.results.forEach((r: any) => {

                rows.push({

                    Prueba: `${ev.distance}m ${STROKE_ES[ev.stroke] ?? ev.stroke}`,

                    Sexo: GENDER_ES[ev.gender] ?? ev.gender,

                    Nadador: getSwimmerName(r),

                    Club: r.clubName ?? "",

                    Tiempo: r.time ?? "",

                    Puesto: isDisqualified(r) ? "DQ" : (r.rank ?? ""),

                    Calle: r.lane ?? "",

                    Serie: r.heat ?? "",

                    DQ: isDisqualified(r) ? "Sí" : "No"

                });

            });

        });

        const ws = XLSX.utils.json_to_sheet(rows);

        const wb = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            wb,
            ws,
            "Resultados"
        );

        const buffer = XLSX.write(wb, {
            bookType: "xlsx",
            type: "array"
        });

        saveAs(
            new Blob([buffer]),
            `${meet.name ?? "competicion"}.xlsx`
        );
    };

    /* ================================
       ESTADOS DE CARGA
    ================================ */

    if (loading) {

        return (
            <IonPage className="meet-page">
                <IonContent className="meet-content">
                    <div className="meet-message">
                        Cargando competición...
                    </div>
                </IonContent>
            </IonPage>
        );
    }

    if (!meet) {

        return (
            <IonPage className="meet-page">
                <IonContent className="meet-content">
                    <div className="meet-message">
                        No se han encontrado los datos de la competición.
                    </div>
                </IonContent>
            </IonPage>
        );
    }

    /* ================================
       RENDER
    ================================ */

    return (

        <IonPage className="meet-page">

            <IonContent
                className="meet-content"
                scrollY={true}
                fullscreen={true}
            >

                <div className="meet-container">

                    {/* TÍTULO */}

                    <h1 className="meet-title">
                        {meet.name}
                    </h1>

                    {/* FILTROS */}

                    <div className="filters-bar">

                        <input
                            type="text"
                            placeholder="Buscar nadador o club"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />

                        <input
                            type="text"
                            placeholder="Buscar prueba (ej: 200 estilos)"
                            value={eventSearch}
                            onChange={e => setEventSearch(e.target.value)}
                        />

                        <select
                            value={genderFilter}
                            onChange={e => setGenderFilter(e.target.value)}
                        >
                            <option value="">Todos los sexos</option>
                            <option value="M">Masculino</option>
                            <option value="F">Femenino</option>
                        </select>

                        {/* BOTÓN GANADORES */}

                        <button
                            className={`winner-button ${onlyWinners ? "active" : ""}`}
                            onClick={() => setOnlyWinners(!onlyWinners)}
                        >
                            {onlyWinners
                                ? "🏆 Mostrar todos"
                                : "🏆 Solo ganadores"}
                        </button>

                        {/* EXPORTACIONES */}

                        <button
                            className="export-button"
                            onClick={exportPDF}
                        >
                            📄 Exportar PDF
                        </button>

                        <button
                            className="export-button"
                            onClick={exportExcel}
                        >
                            📊 Exportar Excel
                        </button>

                    </div>

                    {/* CONTADOR */}

                    <div className="meet-results-info">
                        {onlyWinners
                            ? "Mostrando los ganadores de cada prueba"
                            : "Mostrando todos los resultados ordenados por puesto"}
                    </div>

                    {/* SIN RESULTADOS */}

                    {!hasResults && (

                        <div className="no-results">
                            No hay resultados con estos filtros.
                        </div>

                    )}

                    {/* PRUEBAS */}

                    {filteredEvents.map((ev: any) => (

                        <section
                            key={ev.eventId}
                            className="event-section"
                        >

                            <h3 className="event-title">

                                {ev.distance}m{" "}
                                {STROKE_ES[ev.stroke] ?? ev.stroke}

                                {" — "}

                                {GENDER_ES[ev.gender] ?? ev.gender}

                            </h3>

                            <div className="table-wrapper">

                                <table className="results-table">

                                    <thead>

                                        <tr>
                                            <th>Pos</th>
                                            <th>Nadador</th>
                                            <th>Club</th>
                                            <th>Tiempo</th>
                                            <th>Calle</th>
                                            <th>Serie</th>
                                            <th>DQ</th>
                                        </tr>

                                    </thead>

                                    <tbody>

                                        {ev.results.map((r: any, i: number) => (

                                            <tr
                                                key={r.resultId ?? `${ev.eventId}-${i}`}
                                                className={isDisqualified(r) ? "dq-row" : ""}
                                            >

                                                <td>
                                                    {isDisqualified(r)
                                                        ? "DQ"
                                                        : (r.rank ?? "-")}
                                                </td>

                                                <td className="swimmer-name">
                                                    {getSwimmerName(r)}
                                                </td>

                                                <td>
                                                    {r.clubName ?? "-"}
                                                </td>

                                                <td className="swimmer-time">
                                                    {r.time ?? "-"}
                                                </td>

                                                <td>
                                                    {r.lane ?? "-"}
                                                </td>

                                                <td>
                                                    {r.heat ?? "-"}
                                                </td>

                                                <td>
                                                    {isDisqualified(r) ? "Sí" : "No"}
                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        </section>

                    ))}

                </div>

            </IonContent>

        </IonPage>

    );
};

export default Meet;
