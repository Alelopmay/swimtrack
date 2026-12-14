
import { useEffect, useMemo, useState } from "react";
import {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardContent,
    IonSpinner,
    IonSelect,
    IonSelectOption,
    IonItem,
    IonLabel,
    IonIcon,
    IonText,
    IonButton
} from "@ionic/react";

import { flagOutline, refreshOutline } from "ionicons/icons";

import eventService from "../Service/EventService";
import "./Tab3.css";

/* ---------------------------------------------------------
   TIPADOS
--------------------------------------------------------- */
interface EventType {
    distance: string;
    stroke: string;
    gender: string;
    poolType: string;
}

type FilterValue = string;

/* ---------------------------------------------------------
   TRADUCTOR DE ESTILOS
--------------------------------------------------------- */
const translateStroke = (stroke: string): string => {
    const map: Record<string, string> = {
        FREE: "Libre",
        BACK: "Espalda",
        BREAST: "Braza",
        FLY: "Mariposa"
    };

    return map[stroke?.toUpperCase()] || stroke;
};

/* ---------------------------------------------------------
   CONVERSIÓN DE PISCINA
--------------------------------------------------------- */
const convertPoolType = (pool: string | null): string => {
    if (!pool) return "Desconocida";

    const map: Record<string, string> = {
        LCM: "50",
        SCM: "25",
        LCM25: "50",
        SCM25: "25"
    };

    return map[pool.toUpperCase()] || pool;
};

/* ---------------------------------------------------------
   TRADUCTOR DE GÉNERO
--------------------------------------------------------- */
const translateGender = (gender: string): string => {
    const map: Record<string, string> = {
        M: "Masculino",
        F: "Femenino",
        MIXED: "Mixto"
    };

    return map[gender?.toUpperCase()] || gender || "No especificado";
};

/* ---------------------------------------------------------
   COMPONENTE
--------------------------------------------------------- */
const Tab3: React.FC = () => {
    const [types, setTypes] = useState<EventType[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [fDistance, setFDistance] = useState<FilterValue>("");
    const [fStroke, setFStroke] = useState<FilterValue>("");
    const [fPool, setFPool] = useState<FilterValue>("");

    /* -----------------------------------------------------
       CARGAR TIPOS DE PRUEBAS
    ----------------------------------------------------- */
    const loadTypes = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await eventService.getAllTypes();

            const fixed: EventType[] = (Array.isArray(data) ? data : []).map(
                (t: any) => ({
                    ...t,
                    distance: String(t.distance ?? ""),
                    stroke: String(t.stroke ?? ""),
                    gender: String(t.gender ?? ""),
                    poolType: convertPoolType(t.poolType)
                })
            );

            setTypes(fixed);
        } catch (e: any) {
            console.error("Error cargando tipos de pruebas:", e);
            setError(
                e?.message || "No se han podido cargar los tipos de pruebas."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTypes();
    }, []);

    /* -----------------------------------------------------
       FILTRAR PRUEBAS
    ----------------------------------------------------- */
    const filtered = useMemo(() => {
        return types.filter(t =>
            (fDistance === "" || t.distance === fDistance) &&
            (fStroke === "" || t.stroke === fStroke) &&
            (fPool === "" || t.poolType === fPool)
        );
    }, [types, fDistance, fStroke, fPool]);

    /* -----------------------------------------------------
       LIMPIAR FILTROS
    ----------------------------------------------------- */
    const clearFilters = () => {
        setFDistance("");
        setFStroke("");
        setFPool("");
    };

    const hasFilters = Boolean(fDistance || fStroke || fPool);

    /* -----------------------------------------------------
       VISTA
    ----------------------------------------------------- */
    return (
        <IonPage className="tab3-page">

            {/* CABECERA */}
            <IonHeader>
                <IonToolbar className="tab3-toolbar">
                    <IonTitle>Tipos de Pruebas</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent className="ion-padding pool-bg">

                {/* CARGANDO */}
                {loading && (
                    <div className="tab3-center">
                        <IonSpinner name="crescent" />
                        <p className="loading-text">
                            Cargando pruebas...
                        </p>
                    </div>
                )}

                {/* ERROR */}
                {!loading && error && (
                    <IonCard className="tab3-error-card">
                        <IonCardContent>
                            <IonText color="danger">
                                <p>{error}</p>
                            </IonText>

                            <IonButton
                                expand="block"
                                onClick={loadTypes}
                            >
                                <IonIcon
                                    icon={refreshOutline}
                                    slot="start"
                                />
                                Reintentar
                            </IonButton>
                        </IonCardContent>
                    </IonCard>
                )}

                {/* CONTENIDO */}
                {!loading && !error && (
                    <>
                        {/* FILTROS */}
                        <div className="tab3-filter-container">

                            <div className="tab3-filter-header">
                                <div>
                                    <h2>Filtrar pruebas</h2>
                                    <p>
                                        Selecciona los criterios que quieras consultar
                                    </p>
                                </div>

                                {hasFilters && (
                                    <IonButton
                                        fill="clear"
                                        className="tab3-clear-button"
                                        onClick={clearFilters}
                                    >
                                        Limpiar
                                    </IonButton>
                                )}
                            </div>

                            <div className="filters">

                                {/* DISTANCIA */}
                                <IonItem className="tab3-filter-item">
                                    <IonLabel position="stacked">
                                        Distancia
                                    </IonLabel>

                                    <IonSelect
                                        interface="popover"
                                        interfaceOptions={{
                                            cssClass: "tab3-select-popover"
                                        }}
                                        value={fDistance}
                                        placeholder="Todas"
                                        onIonChange={e =>
                                            setFDistance(e.detail.value || "")
                                        }
                                    >
                                        <IonSelectOption value="">
                                            Todas
                                        </IonSelectOption>

                                        {[50, 100, 200, 400, 800, 1500].map(m => (
                                            <IonSelectOption
                                                key={m}
                                                value={String(m)}
                                            >
                                                {m} metros
                                            </IonSelectOption>
                                        ))}
                                    </IonSelect>
                                </IonItem>

                                {/* ESTILO */}
                                <IonItem className="tab3-filter-item">
                                    <IonLabel position="stacked">
                                        Estilo
                                    </IonLabel>

                                    <IonSelect
                                        interface="popover"
                                        interfaceOptions={{
                                            cssClass: "tab3-select-popover"
                                        }}
                                        value={fStroke}
                                        placeholder="Todos"
                                        onIonChange={e =>
                                            setFStroke(e.detail.value || "")
                                        }
                                    >
                                        <IonSelectOption value="">
                                            Todos
                                        </IonSelectOption>

                                        <IonSelectOption value="FREE">
                                            Libre
                                        </IonSelectOption>

                                        <IonSelectOption value="BACK">
                                            Espalda
                                        </IonSelectOption>

                                        <IonSelectOption value="BREAST">
                                            Braza
                                        </IonSelectOption>

                                        <IonSelectOption value="FLY">
                                            Mariposa
                                        </IonSelectOption>
                                    </IonSelect>
                                </IonItem>

                                {/* PISCINA */}
                                <IonItem className="tab3-filter-item">
                                    <IonLabel position="stacked">
                                        Piscina
                                    </IonLabel>

                                    <IonSelect
                                        interface="popover"
                                        interfaceOptions={{
                                            cssClass: "tab3-select-popover"
                                        }}
                                        value={fPool}
                                        placeholder="Todas"
                                        onIonChange={e =>
                                            setFPool(e.detail.value || "")
                                        }
                                    >
                                        <IonSelectOption value="">
                                            Todas
                                        </IonSelectOption>

                                        <IonSelectOption value="25">
                                            25 metros
                                        </IonSelectOption>

                                        <IonSelectOption value="50">
                                            50 metros
                                        </IonSelectOption>
                                    </IonSelect>
                                </IonItem>

                            </div>
                        </div>

                        {/* RESULTADOS */}
                        <div className="tab3-results-header">
                            <h2>Pruebas disponibles</h2>

                            <span className="tab3-results-count">
                                {filtered.length} pruebas
                            </span>
                        </div>

                        {/* SIN RESULTADOS */}
                        {filtered.length === 0 && (
                            <div className="no-results">
                                <IonIcon icon={flagOutline} />
                                <h3>No hay pruebas disponibles</h3>
                                <p>
                                    No hay pruebas que coincidan con los filtros seleccionados.
                                </p>

                                {hasFilters && (
                                    <IonButton
                                        fill="outline"
                                        onClick={clearFilters}
                                    >
                                        Limpiar filtros
                                    </IonButton>
                                )}
                            </div>
                        )}

                        {/* GRID DE TARJETAS */}
                        {filtered.length > 0 && (
                            <div className="events-grid">
                                {filtered.map((t, idx) => (
                                    <IonCard
                                        key={`${t.distance}-${t.stroke}-${t.gender}-${t.poolType}-${idx}`}
                                        className="event-card"
                                        routerLink={`/ranking/${encodeURIComponent(t.distance)}/${encodeURIComponent(t.stroke)}/${encodeURIComponent(t.gender)}/${encodeURIComponent(t.poolType)}`}
                                        button
                                    >
                                        <IonCardContent className="event-card-content">

                                            <div className="event-title">
                                                <IonIcon icon={flagOutline} />

                                                <h3>
                                                    {t.distance}m — {translateStroke(t.stroke)}
                                                </h3>
                                            </div>

                                            <div className="event-info">

                                                <div>
                                                    <strong>Género</strong>
                                                    <span>
                                                        {translateGender(t.gender)}
                                                    </span>
                                                </div>

                                                <div>
                                                    <strong>Piscina</strong>
                                                    <span>
                                                        {t.poolType}m
                                                    </span>
                                                </div>

                                            </div>

                                            <div className="tab3-card-footer">
                                                Consultar ranking
                                                <span>→</span>
                                            </div>

                                        </IonCardContent>
                                    </IonCard>
                                ))}
                            </div>
                        )}
                    </>
                )}

            </IonContent>
        </IonPage>
    );
};

export default Tab3;
