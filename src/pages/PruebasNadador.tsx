
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar, Line } from "react-chartjs-2";

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSpinner,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonModal,
  IonIcon,
} from "@ionic/react";

import {
  closeOutline,
  trophyOutline,
  barChartOutline,
  trendingUpOutline,
  timeOutline,
} from "ionicons/icons";

import resultService from "../Service/ResultService";
import { convertStroke } from "../utils/strokeConverter";

import "./PruebasNadador.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

// ==================================================
// CONVERSIÓN DE TIEMPOS
// ==================================================

const timeToSeconds = (time: any): number => {
  if (time === null || time === undefined || time === "") return 0;

  if (typeof time === "number") return time;

  const value = String(time).trim();
  const parts = value.split(":").map(Number);

  if (parts.some((part) => !Number.isFinite(part))) return 0;

  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }

  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }

  return Number(value) || 0;
};

const formatSecondsToTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return "--:--";

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const formattedSeconds = secs.toFixed(2).padStart(5, "0");

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${formattedSeconds}`;
  }

  return `${String(minutes).padStart(2, "0")}:${formattedSeconds}`;
};

// ==================================================
// CONVERSIÓN DE FECHAS
// ==================================================

const dateToTimestamp = (date: any): number => {
  if (!date) return 0;

  const value = String(date).trim();

  const spanishDate = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  if (spanishDate) {
    return new Date(
      Number(spanishDate[3]),
      Number(spanishDate[2]) - 1,
      Number(spanishDate[1])
    ).getTime();
  }

  const timestamp = new Date(value).getTime();

  return Number.isNaN(timestamp) ? 0 : timestamp;
};

const formatDate = (date: any): string => {
  const timestamp = dateToTimestamp(date);

  if (!timestamp) return date ? String(date) : "Sin fecha";

  return new Intl.DateTimeFormat("es-ES").format(new Date(timestamp));
};

// ==================================================
// TRADUCCIÓN DE ESTILOS
// ==================================================

const translateStroke = (stroke: any): string => {
  if (!stroke) return "Estilo no indicado";

  const value = String(stroke).trim().toLowerCase();

  const translations: Record<string, string> = {
    freestyle: "Libre",
    free: "Libre",
    backstroke: "Espalda",
    back: "Espalda",
    espalda: "Espalda",
    breaststroke: "Braza",
    breast: "Braza",
    braza: "Braza",
    butterfly: "Mariposa",
    fly: "Mariposa",
    mariposa: "Mariposa",
    medley: "Estilos",
    individualmedley: "Estilos",
    estilos: "Estilos",
  };

  return translations[value] || convertStroke(stroke) || stroke;
};

const getPoolName = (poolType: string): string => {
  if (poolType === "LCM") return "Piscina de 50 m";
  if (poolType === "SCM") return "Piscina de 25 m";

  return poolType || "Piscina no indicada";
};

// ==================================================
// AGRUPACIÓN DE PRUEBAS
// ==================================================

const groupEvents = (events: any[]) => {
  const groups: Record<string, any[]> = {};

  events.forEach((event) => {
    const pool = event.poolType === "LCM" ? "50 m" : "25 m";

    const key = `${event.distance} m ${translateStroke(event.stroke)} — ${pool}`;

    if (!groups[key]) groups[key] = [];

    groups[key].push(event);
  });

  return groups;
};

// ==================================================
// COMPONENTE PRINCIPAL
// ==================================================

const PruebasNadador: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedGroup, setSelectedGroup] = useState("TODAS");

  // Dos modos independientes.
  const [viewMode, setViewMode] = useState<"PARCIALES" | "EVOLUCION">(
    "EVOLUCION"
  );

  // Modales.
  const [modalSplits, setModalSplits] = useState(false);
  const [modalMejores, setModalMejores] = useState(false);
  const [modalTotal, setModalTotal] = useState(false);

  // Parciales.
  const [splits, setSplits] = useState<any[]>([]);
  const [selectedResult, setSelectedResult] = useState<number | null>(null);
  const [loadingSplits, setLoadingSplits] = useState(false);

  // ==================================================
  // CARGAR RESULTADOS
  // ==================================================

  useEffect(() => {
    let active = true;

    const loadEvents = async () => {
      try {
        if (!id) return;

        setLoading(true);
        setError("");

        const data = await resultService.getFullResultsBySwimmer(
          Number(id)
        );

        if (active) {
          setEvents(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Error cargando resultados:", err);

        if (active) {
          setError("No se pudieron cargar los resultados.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadEvents();

    return () => {
      active = false;
    };
  }, [id]);

  // ==================================================
  // AGRUPAR PRUEBAS
  // ==================================================

  const grouped = useMemo(() => groupEvents(events), [events]);

  const groupsList = useMemo(
    () => ["TODAS", ...Object.keys(grouped)],
    [grouped]
  );

  const filteredEvents = useMemo(() => {
    return selectedGroup === "TODAS"
      ? events
      : grouped[selectedGroup] || [];
  }, [selectedGroup, events, grouped]);

  // ==================================================
  // EVOLUCIÓN TEMPORAL
  // SOLO RESULTADOS TOTALES
  // ==================================================

  const evolutionEvents = useMemo(() => {
    if (selectedGroup === "TODAS") return [];

    return [...filteredEvents]
      .filter(
        (event) =>
          dateToTimestamp(event.startDate) > 0 &&
          timeToSeconds(event.time) > 0
      )
      .sort(
        (a, b) =>
          dateToTimestamp(a.startDate) -
          dateToTimestamp(b.startDate)
      );
  }, [filteredEvents, selectedGroup]);

  // ==================================================
  // MEJOR Y PEOR TIEMPO
  // ==================================================

  const bestAndWorst = useMemo(() => {
    if (evolutionEvents.length === 0) {
      return { best: null, worst: null };
    }

    const sorted = [...evolutionEvents].sort(
      (a, b) => timeToSeconds(a.time) - timeToSeconds(b.time)
    );

    return {
      best: sorted[0],
      worst: sorted[sorted.length - 1],
    };
  }, [evolutionEvents]);

  // ==================================================
  // MEJORES MARCAS
  // ==================================================

  const bestMarks = useMemo(() => {
    return Object.entries(grouped)
      .map(([name, results]) => {
        const valid = results.filter(
          (event) => timeToSeconds(event.time) > 0
        );

        const best = [...valid].sort(
          (a, b) => timeToSeconds(a.time) - timeToSeconds(b.time)
        )[0];

        return { name, best };
      })
      .filter((item) => item.best);
  }, [grouped]);

  // ==================================================
  // CARGAR PARCIALES DE UN RESULTADO
  // ==================================================

  const openSplitsModal = async (resultId: number) => {
    setSelectedResult(resultId);
    setSplits([]);
    setModalSplits(true);
    setLoadingSplits(true);

    try {
      const data = await resultService.getSplitsByResult(resultId);

      setSplits(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error cargando parciales:", err);
      setSplits([]);
    } finally {
      setLoadingSplits(false);
    }
  };

  // ==================================================
  // DATOS GRÁFICA EVOLUCIÓN
  // ==================================================

  const evolutionChartData = {
    labels: evolutionEvents.map((event) =>
      formatDate(event.startDate)
    ),
    datasets: [
      {
        label: "Tiempo total",
        data: evolutionEvents.map((event) =>
          timeToSeconds(event.time)
        ),
        borderColor: "#3880ff",
        backgroundColor: "#3880ff",
        pointRadius: 6,
        pointHoverRadius: 9,
        borderWidth: 2,
        tension: 0.25,
      },
    ],
  };

  const evolutionChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const event = evolutionEvents[context.dataIndex];

            return [
              `Tiempo total: ${formatSecondsToTime(context.raw)}`,
              `Fecha: ${formatDate(event.startDate)}`,
            ];
          },
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: "Fecha de competición",
        },
      },
      y: {
        title: {
          display: true,
          text: "Tiempo total",
        },
        ticks: {
          callback: (value: number) =>
            formatSecondsToTime(Number(value)),
        },
      },
    },
  };

  // ==================================================
  // DATOS GRÁFICA PARCIALES
  // ==================================================

  const splitsChartData = {
    labels: splits.map((split) => `${split.distance} m`),
    datasets: [
      {
        label: "Tiempo del parcial",
        data: splits.map((split) => timeToSeconds(split.time)),
        backgroundColor: "#10b981",
        borderRadius: 7,
      },
    ],
  };

  const splitsChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context: any) =>
            `Tiempo: ${formatSecondsToTime(context.raw)}`,
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: "Distancia del parcial",
        },
      },
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Tiempo del parcial (segundos)",
        },
      },
    },
  };

  // ==================================================
  // GRÁFICA COMPARACIÓN GENERAL
  // ==================================================

  const totalChartData = {
    labels: events.map(
      (event) =>
        `${event.distance} m ${translateStroke(event.stroke)}`
    ),
    datasets: [
      {
        label: "Tiempo total",
        data: events.map((event) => timeToSeconds(event.time)),
        backgroundColor: "#3880ff",
        borderRadius: 6,
      },
    ],
  };

  const totalChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context: any) =>
            `Tiempo total: ${formatSecondsToTime(context.raw)}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Tiempo total (segundos)",
        },
      },
    },
  };

  // ==================================================
  // CARGANDO
  // ==================================================

  if (loading) {
    return (
      <IonPage>
        <IonContent className="ion-padding">
          <div className="loading-container">
            <IonSpinner name="crescent" />
            <p>Cargando resultados del nadador...</p>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  if (error) {
    return (
      <IonPage>
        <IonContent className="ion-padding">
          <p className="error-message">{error}</p>
        </IonContent>
      </IonPage>
    );
  }

  // ==================================================
  // VISTA PRINCIPAL
  // ==================================================

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Pruebas del nadador</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding pruebas-content">

        <div className="pruebas-header">
          <h2>Historial de resultados</h2>
          <p>Consulta los tiempos y la evolución de cada prueba.</p>
        </div>

        {/* TARJETAS SUPERIORES */}

        <div className="stats-grid">
          <button
            className="stat-card"
            onClick={() => setModalMejores(true)}
          >
            <IonIcon icon={trophyOutline} />
            <span>Mejores marcas</span>
          </button>

          <button
            className="stat-card"
            onClick={() => setModalTotal(true)}
          >
            <IonIcon icon={barChartOutline} />
            <span>Comparar pruebas</span>
          </button>
        </div>

        {/* SELECTOR DE PRUEBA */}

        <div className="filter-container">
          <label>Seleccionar prueba</label>

          <IonSelect
            value={selectedGroup}
            placeholder="Selecciona una prueba"
            interface="popover"
            onIonChange={(event) =>
              setSelectedGroup(event.detail.value)
            }
          >
            {groupsList.map((group) => (
              <IonSelectOption key={group} value={group}>
                {group === "TODAS" ? "Todas las pruebas" : group}
              </IonSelectOption>
            ))}
          </IonSelect>
        </div>

        {/* SELECTOR DE MODO */}

        <div className="view-mode-selector">
          <button
            className={viewMode === "PARCIALES" ? "active" : ""}
            onClick={() => setViewMode("PARCIALES")}
          >
            <IonIcon icon={barChartOutline} />
            Ver parciales
          </button>

          <button
            className={viewMode === "EVOLUCION" ? "active" : ""}
            onClick={() => setViewMode("EVOLUCION")}
          >
            <IonIcon icon={trendingUpOutline} />
            Evolución temporal
          </button>
        </div>

        {/* ==================================================
            MODO EVOLUCIÓN TEMPORAL
        ================================================== */}

        {viewMode === "EVOLUCION" && (
          <>
            {selectedGroup === "TODAS" ? (
              <p className="empty-message">
                Selecciona una prueba concreta para consultar su evolución temporal.
              </p>
            ) : (
              <>
                <div className="section-heading">
                  <div>
                    <h3>Evolución temporal</h3>
                    <p>
                      Evolución del tiempo total en cada competición.
                    </p>
                  </div>

                  <IonIcon icon={trendingUpOutline} />
                </div>

                {bestAndWorst.best && (
                  <div className="best-worst-grid">
                    <div className="time-highlight best-time">
                      <span>Mejor tiempo</span>

                      <strong>
                        {formatSecondsToTime(
                          timeToSeconds(bestAndWorst.best.time)
                        )}
                      </strong>

                      <small>
                        {formatDate(bestAndWorst.best.startDate)}
                      </small>
                    </div>

                    <div className="time-highlight worst-time">
                      <span>Peor tiempo</span>

                      <strong>
                        {formatSecondsToTime(
                          timeToSeconds(bestAndWorst.worst.time)
                        )}
                      </strong>

                      <small>
                        {formatDate(bestAndWorst.worst.startDate)}
                      </small>
                    </div>
                  </div>
                )}

                {evolutionEvents.length > 0 ? (
                  <>
                    <div className="chart-container evolution-chart">
                      <Line
                        data={evolutionChartData}
                        options={evolutionChartOptions}
                      />
                    </div>

                    <div className="section-heading">
                      <div>
                        <h3>Historial de tiempos totales</h3>
                        <p>
                          Fecha y resultado final de cada competición.
                        </p>
                      </div>
                    </div>

                    <div className="splits-table-wrapper">
                      <table className="splits-table">
                        <thead>
                          <tr>
                            <th>Fecha</th>
                            <th>Tiempo total</th>
                          </tr>
                        </thead>

                        <tbody>
                          {evolutionEvents.map((event) => (
                            <tr key={event.id}>
                              <td>{formatDate(event.startDate)}</td>
                              <td>
                                {formatSecondsToTime(
                                  timeToSeconds(event.time)
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <p className="empty-message">
                    No hay resultados con fecha y tiempo para mostrar.
                  </p>
                )}
              </>
            )}
          </>
        )}

        {/* ==================================================
            MODO PARCIALES
        ================================================== */}

        {viewMode === "PARCIALES" && (
          <>
            <div className="section-heading">
              <div>
                <h3>Resultados y parciales</h3>
                <p>
                  Selecciona una competición para consultar sus parciales.
                </p>
              </div>

              <IonIcon icon={timeOutline} />
            </div>

            <div className="results-list">
              {filteredEvents.length === 0 ? (
                <p className="empty-message">
                  No hay resultados para esta prueba.
                </p>
              ) : (
                filteredEvents.map((event) => (
                  <div className="result-card" key={event.id}>
                    <div className="result-main">
                      <div>
                        <h4>
                          {event.distance} m {translateStroke(event.stroke)}
                        </h4>

                        <p>{getPoolName(event.poolType)}</p>

                        <small>
                          {formatDate(event.startDate)}
                        </small>
                      </div>

                      <div className="result-time">
                        <strong>
                          {formatSecondsToTime(
                            timeToSeconds(event.time)
                          )}
                        </strong>

                        <IonButton
                          size="small"
                          onClick={() => openSplitsModal(event.id)}
                        >
                          Ver parciales
                        </IonButton>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* ==================================================
            MODAL DE PARCIALES
        ================================================== */}

        <IonModal
          isOpen={modalSplits}
          onDidDismiss={() => setModalSplits(false)}
        >
          <IonHeader>
            <IonToolbar>
              <IonTitle>
                Parciales del resultado #{selectedResult}
              </IonTitle>

              <IonButton
                slot="end"
                fill="clear"
                onClick={() => setModalSplits(false)}
              >
                <IonIcon icon={closeOutline} />
              </IonButton>
            </IonToolbar>
          </IonHeader>

          <IonContent className="ion-padding">
            {loadingSplits ? (
              <div className="loading-container">
                <IonSpinner name="crescent" />
                <p>Cargando parciales...</p>
              </div>
            ) : splits.length === 0 ? (
              <p className="empty-message">
                No hay parciales para este resultado.
              </p>
            ) : (
              <>
                <h3>Tiempos parciales</h3>

                <div className="chart-container">
                  <Bar
                    data={splitsChartData}
                    options={splitsChartOptions}
                  />
                </div>

                <div className="splits-table-wrapper">
                  <table className="splits-table">
                    <thead>
                      <tr>
                        <th>Distancia</th>
                        <th>Tiempo</th>
                      </tr>
                    </thead>

                    <tbody>
                      {splits.map((split) => (
                        <tr key={split.id}>
                          <td>{split.distance} m</td>
                          <td>
                            {formatSecondsToTime(
                              timeToSeconds(split.time)
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </IonContent>
        </IonModal>

        {/* ==================================================
            MODAL MEJORES MARCAS
        ================================================== */}

        <IonModal
          isOpen={modalMejores}
          onDidDismiss={() => setModalMejores(false)}
        >
          <IonHeader>
            <IonToolbar>
              <IonTitle>Mejores marcas</IonTitle>

              <IonButton
                slot="end"
                fill="clear"
                onClick={() => setModalMejores(false)}
              >
                <IonIcon icon={closeOutline} />
              </IonButton>
            </IonToolbar>
          </IonHeader>

          <IonContent className="ion-padding">
            {bestMarks.map((item) => (
              <div className="best-mark-row" key={item.name}>
                <div>
                  <strong>{item.name}</strong>
                  <small>
                    {formatDate(item.best.startDate)}
                  </small>
                </div>

                <strong>
                  {formatSecondsToTime(
                    timeToSeconds(item.best.time)
                  )}
                </strong>
              </div>
            ))}
          </IonContent>
        </IonModal>

        {/* ==================================================
            MODAL COMPARACIÓN GENERAL
        ================================================== */}

        <IonModal
          isOpen={modalTotal}
          onDidDismiss={() => setModalTotal(false)}
        >
          <IonHeader>
            <IonToolbar>
              <IonTitle>Comparación de pruebas</IonTitle>

              <IonButton
                slot="end"
                fill="clear"
                onClick={() => setModalTotal(false)}
              >
                <IonIcon icon={closeOutline} />
              </IonButton>
            </IonToolbar>
          </IonHeader>

          <IonContent className="ion-padding">
            <h3>Tiempos totales por prueba</h3>

            <div className="chart-container total-chart">
              <Bar
                data={totalChartData}
                options={totalChartOptions}
              />
            </div>
          </IonContent>
        </IonModal>

      </IonContent>
    </IonPage>
  );
};

export default PruebasNadador;
