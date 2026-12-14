import {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonButton,
    IonModal,
    IonItem,
    IonLabel,
    IonInput,
    IonList
} from "@ionic/react";

import { useState, useEffect } from "react";

import "./WorkoutPage.css";
import Pulsometro from "../components/Pulsometro";

import RestPanel from "../components/RestPanel";
import ExerciseProgress from "../components/ExerciseProgress";
import Chrono from "../components/Chrono";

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

type ExerciseStatus = "PENDING" | "ACTIVE" | "DONE";

type Exercise = {
    id: number;
    series: number;
    distance: number;
    restBetweenSeries: number;
    restAfterExercise: number;
    status: ExerciseStatus;
    sets: SetBlock[];
    totals: number[];
};

/* =====================
   COMPONENTE
===================== */
const WorkoutPage: React.FC = () => {

    /* =====================
       EJERCICIOS
    ===================== */
    const [exercises, setExercises] = useState<Exercise[]>([
        {
            id: 1,
            series: 4,
            distance: 50,
            restBetweenSeries: 25,
            restAfterExercise: 60,
            status: "ACTIVE",
            sets: [{ setIndex: 1, splits: [] }],
            totals: []
        },
        {
            id: 2,
            series: 6,
            distance: 100,
            restBetweenSeries: 30,
            restAfterExercise: 90,
            status: "PENDING",
            sets: [{ setIndex: 1, splits: [] }],
            totals: []
        }
    ]);





    const activeExercise = exercises.find(e => e.status === "ACTIVE");

    /* =====================
       SPLIT → SET ACTUAL
    ===================== */
    const handleSplit = (lapTime: number) => {
        if (!activeExercise) return;

        setExercises(prev =>
            prev.map(ex => {
                if (ex.id !== activeExercise.id) return ex;

                const currentSet = ex.sets[ex.sets.length - 1];

                return {
                    ...ex,
                    sets: [
                        ...ex.sets.slice(0, -1),
                        {
                            ...currentSet,
                            splits: [
                                ...currentSet.splits,
                                {
                                    index: currentSet.splits.length + 1,
                                    time: lapTime
                                }
                            ]
                        }
                    ]
                };
            })
        );
    };

    /* =====================
       RESET → CIERRA SET
    ===================== */
    const handleTotal = (totalTime: number) => {
        if (!activeExercise) return;

        setCompletedSeries(c => {
            const next = c + 1;

            if (next < activeExercise.series) {
                setRestTime(activeExercise.restBetweenSeries);
            } else {
                setRestTime(activeExercise.restAfterExercise);
            }

            // 🔥 FORZAMOS SIEMPRE REINICIO DEL DESCANSO
            setResting(false);
            setTimeout(() => setResting(true), 0);

            return next;
        });

        setExercises(prev =>
            prev.map(ex => {
                if (ex.id !== activeExercise.id) return ex;

                return {
                    ...ex,
                    totals: [...ex.totals, totalTime],
                    sets: [
                        ...ex.sets,
                        {
                            setIndex: ex.sets.length + 1,
                            splits: []
                        }
                    ]
                };
            })
        );
    };



    /* =====================
       CAMBIAR EJERCICIO
    ===================== */
    const selectExercise = (id: number) => {
        setExercises(prev =>
            prev.map(ex => {
                if (ex.id === id) {
                    return {
                        ...ex,
                        status: "ACTIVE"
                    };
                }

                if (ex.status === "ACTIVE") {
                    return {
                        ...ex,
                        status: "DONE"
                    };
                }

                return ex;
            })
        );

        // 🔁 Reset SOLO del control de descanso
        setCompletedSeries(0);
        setResting(false);
        setRestTime(0);
    };


    /* =====================
       DESCANSO
    ===================== */
    const [restTime, setRestTime] = useState(0);      
    const [resting, setResting] = useState(false);
    const [completedSeries, setCompletedSeries] = useState(0);
    useEffect(() => {
        if (!resting || restTime <= 0) return;

        const timer = setInterval(() => {
            setRestTime(t => {
                if (t <= 1) {
                    clearInterval(timer);
                    setResting(false);
                    return 0;
                }
                return t - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [resting, restTime]);
    /* =====================
       MODAL NUEVO EJERCICIO
    ===================== */
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({
        series: 4,
        distance: 50,
        restBetweenSeries: 25,
        restAfterExercise: 60
    });

    const addExercise = () => {
        setExercises(prev => [
            ...prev,
            {
                id: Date.now(),
                ...form,
                status: "PENDING",
                sets: [{ setIndex: 1, splits: [] }],
                totals: []
            }
        ]);
        setShowModal(false);
    };
 
    return (
        <IonPage>
            <IonHeader>
                <IonToolbar color="primary">
                    <IonTitle>Entrenamiento</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent fullscreen>
                <IonGrid className="tabla-bg">
                    <IonRow>

                        {/* 🟦 LISTA EJERCICIOS */}
                        <IonCol size="3" className="left-panel">
                            <IonCard>
                                <IonCardHeader>
                                    <IonCardTitle>Ejercicios</IonCardTitle>
                                </IonCardHeader>
                                <IonCardContent className="exercise-scroll">
                                    <IonList>
                                        {exercises.map(ex => (
                                            <IonItem
                                                key={ex.id}
                                                button
                                                onClick={() => selectExercise(ex.id)}
                                            >
                                                <IonLabel>
                                                    <strong>
                                                        {ex.series}×{ex.distance}m
                                                    </strong>

                                                    <div>⏱ Serie: {ex.restBetweenSeries}s</div>
                                                    <div>💤 Total: {ex.restAfterExercise}s</div>
                                                    <div>📊 Sets: {ex.sets.length - 1}</div>
                                                    <div>🏁 Totales: {ex.totals.length}</div>

                                                    <div>
                                                        {ex.status === "ACTIVE" && "🟡 En ejecución"}
                                                        {ex.status === "DONE" && "🟢 Finalizado"}
                                                    </div>
                                                </IonLabel>
                                            </IonItem>
                                        ))}
                                    </IonList>
                                </IonCardContent>
                            </IonCard>
                        </IonCol>

                        {/* 🟦 CENTRO */}
                        <IonCol size="6">
                            <IonCard>
                                <IonCardHeader>
                                    <IonCardTitle>Ejercicio activo</IonCardTitle>
                                </IonCardHeader>
                                <IonCardContent>
                                    {activeExercise ? (
                                        <h2>
                                            {activeExercise.series}×{activeExercise.distance}m
                                        </h2>
                                    ) : (
                                        <p>No hay ejercicio activo</p>
                                    )}
                                </IonCardContent>
                            </IonCard>

                            {activeExercise && (
                                <ExerciseProgress
                                    sets={activeExercise.sets.filter(
                                        s => s.splits.length > 0
                                    )}
                                    totals={activeExercise.totals}
                                />
                            )}
                        </IonCol>

                    {/* 🟦 DERECHA */}
                            <IonCol size="3">

                                <Pulsometro />

                                <RestPanel
                                    restTime={restTime}
                                    resting={resting}
                                    onTogglePause={() => setResting(r => !r)}
                                />

                                <Chrono
                                    onSplit={handleSplit}
                                    onTotal={handleTotal}
                                />
                            </IonCol>

                       
                        

                    </IonRow>
                </IonGrid>

                {/* BOTÓN INFERIOR */}
                <div className="bottom-bar">
                    <IonButton onClick={() => setShowModal(true)}>
                        + Nuevo ejercicio
                    </IonButton>
                </div>

                {/* MODAL */}
                <IonModal isOpen={showModal} onDidDismiss={() => setShowModal(false)}>
                    <IonHeader>
                        <IonToolbar color="primary">
                            <IonTitle>Nuevo ejercicio</IonTitle>
                        </IonToolbar>
                    </IonHeader>

                    <IonContent className="ion-padding">
                        {[
                            ["Series", "series"],
                            ["Distancia (m)", "distance"],
                            ["Descanso serie (s)", "restBetweenSeries"],
                            ["Descanso total (s)", "restAfterExercise"]
                        ].map(([label, key]) => (
                            <IonItem key={key}>
                                <IonLabel position="stacked">{label}</IonLabel>
                                <IonInput
                                    type="number"
                                    value={(form as any)[key]}
                                    onIonChange={e =>
                                        setForm({
                                            ...form,
                                            [key]: Number(e.detail.value)
                                        })
                                    }
                                />
                            </IonItem>
                        ))}

                        <IonButton expand="block" onClick={addExercise}>
                            Añadir ejercicio
                        </IonButton>

                        <IonButton
                            expand="block"
                            color="light"
                            onClick={() => setShowModal(false)}
                        >
                            Cancelar
                        </IonButton>
                    </IonContent>
                </IonModal>

            </IonContent>
        </IonPage>
    );
};

export default WorkoutPage;
