import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import eventService from "../Service/EventService";
import "./RankingDePruebas.css";
import {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonMenuButton,
    IonContent,
    IonSpinner
} from "@ionic/react";

const RankingDePrueba: React.FC = () => {
    const { distance, stroke, gender, pool } = useParams<{
        distance: string;
        stroke: string;
        gender: string;
        pool: string;
    }>();

    const [swimmers, setSwimmers] = useState<any[]>([]);
    const [filteredSwimmers, setFilteredSwimmers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    /* ============================
       TRADUCCIONES
    ============================ */
    const translateStroke = (s: string) => {
        const map: Record<string, string> = {
            FREE: "Libre",
            FREESTYLE: "Libre",
            BACK: "Espalda",
            BREAST: "Braza",
            FLY: "Mariposa",
            BUTTERFLY: "Mariposa",
            MEDLEY: "Estilos",
            IM: "Estilos"
        };
        return map[s?.toUpperCase()] ?? s;
    };

    const translateGender = (g: string) => {
        if (g === "M") return "Masculino";
        if (g === "F") return "Femenino";
        return g;
    };

    /* ============================
       UTILIDADES
    ============================ */
    const convertPool = (p: string) => {
        if (p === "25") return "SCM";
        if (p === "50") return "LCM";
        return p;
    };

    const convertTimeToSeconds = (time: string | null | undefined) => {
        if (!time || time === "-" || time === "") return Number.POSITIVE_INFINITY;

        const clean = String(time).replace(",", ".");
        const parts = clean.split(":");

        if (parts.length === 1) {
            const v = parseFloat(parts[0]);
            return isNaN(v) ? Number.POSITIVE_INFINITY : v;
        }

        const minutes = parseInt(parts[0]);
        const seconds = parseFloat(parts[1]);
        return minutes * 60 + seconds;
    };

    /* ============================
       EFECTOS
    ============================ */
    useEffect(() => {
        loadRanking();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [distance, stroke, pool, gender]);

    useEffect(() => {
        filterSwimmers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search, swimmers]);

    /* ============================
       CARGA DE DATOS
    ============================ */
    const loadRanking = async () => {
        setLoading(true);
        const convertedPool = convertPool(pool!);

        try {
            const data = await eventService.getSwimmersByEvent(
                Number(distance),
                stroke!,
                convertedPool,
                gender!
            );

            const filtered = data.filter(
                (s: any) =>
                    !gender ||
                    s.gender?.toUpperCase() === gender!.toUpperCase()
            );

            filtered.sort((a: any, b: any) => {
                const ta = convertTimeToSeconds(a.swimTime ?? a.time ?? a.swimtime);
                const tb = convertTimeToSeconds(b.swimTime ?? b.time ?? b.swimtime);
                return ta - tb;
            });

            const ranked = filtered.map((s: any, idx: number) => ({
                ...s,
                rank: idx + 1
            }));

            setSwimmers(ranked);
            setFilteredSwimmers(ranked);
        } catch (err) {
            console.error("Error cargando ranking:", err);
            setSwimmers([]);
            setFilteredSwimmers([]);
        } finally {
            setLoading(false);
        }
    };

    /* ============================
       FILTRO
    ============================ */
    const filterSwimmers = () => {
        const text = search.toLowerCase().trim();
        if (!text) {
            setFilteredSwimmers([...swimmers]);
            return;
        }

        const filtered = swimmers.filter((s) =>
            `${s.firstname} ${s.lastname}`.toLowerCase().includes(text)
        );

        setFilteredSwimmers(filtered);
    };

    /* ============================
       RENDER
    ============================ */
    return (
        <IonPage className="ranking-page">
            <IonHeader>
                <IonToolbar style={{ "--background": "#002147", color: "white" }}>
                    <IonButtons slot="start">
                        <IonMenuButton />
                    </IonButtons>
                    <IonTitle>
                        Ranking — {distance}m {translateStroke(stroke!)}
                    </IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent className="ranking-content">
                <section className="ranking-hero">
                    <div>
                        <h1 className="ranking-title">Ranking</h1>
                        <p className="ranking-subtitle">
                            {distance}m — {translateStroke(stroke!)} —{" "}
                            {translateGender(gender!)} — {pool}m
                        </p>
                    </div>

                    <div className="search-wrap">
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Buscar nadador..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </section>

                {loading && (
                    <div className="loading-block">
                        <IonSpinner name="crescent" />
                        <p className="loading-text">Cargando ranking...</p>
                    </div>
                )}

                {!loading && filteredSwimmers.length === 0 && (
                    <div className="empty-block">
                        No hay nadadores que coincidan.
                    </div>
                )}

                {!loading && filteredSwimmers.length > 0 && (
                    <div className="table-desktop-wrapper">
                        <table className="ranking-table">
                            <thead>
                                <tr>
                                    <th>Puesto</th>
                                    <th>Nombre</th>
                                    <th>Sexo</th>
                                    <th>Tiempo</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredSwimmers.map((s, idx) => (
                                    <tr key={s.externalId ?? idx}>
                                        <td>
                                            <div className={`rank-circle ${s.rank <= 3 ? "top" : ""}`}>
                                                {s.rank}
                                            </div>
                                        </td>
                                        <td>
                                            <strong>{s.firstname} {s.lastname}</strong>
                                        </td>
                                        <td>{s.gender}</td>
                                        <td>{s.swimTime ?? s.time ?? "—"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </IonContent>
        </IonPage>
    );
};

export default RankingDePrueba;
