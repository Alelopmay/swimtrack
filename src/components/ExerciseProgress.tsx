import {
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent
} from "@ionic/react";

import { Line } from "react-chartjs-2";

/* =====================
   TIPOS
===================== */
type Split = {
    index: number;
    time: number;
};

type SetBlock = {
    setIndex: number;
    splits: Split[];
};

/* =====================
   PROPS
===================== */
type ExerciseProgressProps = {
    sets: SetBlock[];
    totals: number[];
};

/* =====================
   COMPONENTE
===================== */
const ExerciseProgress: React.FC<ExerciseProgressProps> = ({ sets, totals }) => {

    /* =====================
       FORMAT MM:SS.cc
    ===================== */
    const formatTime = (ms: number) => {
        const s = Math.floor(ms / 1000);
        const m = Math.floor(s / 60);
        const cs = Math.floor((ms % 1000) / 10);

        return `${m.toString().padStart(2, "0")}:${(s % 60)
            .toString()
            .padStart(2, "0")}.${cs.toString().padStart(2, "0")}`;
    };

    /* =====================
       DATASETS DINÁMICOS
    ===================== */
    const datasets = [
        ...sets.map((set, i) => ({
            label: `Set ${set.setIndex}`,
            data: set.splits.map(s => s.time / 1000),
            borderColor: `hsl(${i * 70}, 80%, 60%)`,
            backgroundColor: "transparent",
            tension: 0.35,
            pointRadius: 5
        })),
        {
            label: "Totales",
            data: totals.map(t => t / 1000),
            borderColor: "#22c55e",
            borderDash: [6, 4],
            pointRadius: 6,
            tension: 0.3
        }
    ];

    const chartData = {
        labels: Array.from(
            { length: Math.max(...sets.map(s => s.splits.length), totals.length) },
            (_, i) => `#${i + 1}`
        ),
        datasets
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: true },
            tooltip: {
                callbacks: {
                    label: (ctx: any) =>
                        `${ctx.dataset.label}: ${formatTime(ctx.raw * 1000)}`
                }
            }
        }
    };

    return (
        <>
            {/* =====================
               PARCIALES
            ===================== */}
            <IonCard>
                <IonCardHeader>
                    <IonCardTitle>Parciales por set</IonCardTitle>
                </IonCardHeader>

                <IonCardContent>
                    <div className="sets-horizontal">

                        {sets.map(set => (
                            <div key={set.setIndex} className="set-column">

                                <h4>Set {set.setIndex}</h4>

                                {set.splits.map(s => (
                                    <p key={s.index}>
                                        Serie {s.index} → {formatTime(s.time)}
                                    </p>
                                ))}

                            </div>
                        ))}

                    </div>
                </IonCardContent>
            </IonCard>


            {/* =====================
               TOTALES
            ===================== */}
            <IonCard>
                <IonCardHeader>
                    <IonCardTitle>Tiempos totales</IonCardTitle>
                </IonCardHeader>

                <IonCardContent>
                    {totals.length === 0 ? (
                        <p style={{ opacity: 0.6 }}>Sin totales</p>
                    ) : (
                        totals.map((t, i) => (
                            <p key={i}>
                                Total {i + 1} → {formatTime(t)}
                            </p>
                        ))
                    )}
                </IonCardContent>
            </IonCard>

            {/* =====================
               GRÁFICA
            ===================== */}
            <IonCard>
                <IonCardHeader>
                    <IonCardTitle>Progreso del ejercicio</IonCardTitle>
                </IonCardHeader>

                <IonCardContent style={{ height: 260 }}>
                    {sets.length + totals.length < 2 ? (
                        <p style={{ opacity: 0.6 }}>
                            Se necesitan varios registros
                        </p>
                    ) : (
                        <Line data={chartData} options={chartOptions} />
                    )}
                </IonCardContent>
            </IonCard>
        </>
    );
};

export default ExerciseProgress;
