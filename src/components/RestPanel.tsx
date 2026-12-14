import {
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonButton
} from "@ionic/react";
import { useEffect, useRef, useState } from "react";

/* =====================
   PROPS
===================== */
type RestPanelProps = {
    restTime: number;          // tiempo inicial en segundos
    resting: boolean;          // si el descanso está activo
    onTogglePause: () => void; // pausar / reanudar
};

/* =====================
   COMPONENTE
===================== */
const RestPanel: React.FC<RestPanelProps> = ({
    restTime,
    resting,
    onTogglePause
}) => {

    const [timeLeft, setTimeLeft] = useState(restTime);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    /* =====================
       FORMATO MM:SS
    ===================== */
    const formatTime = (s: number) => {
        const m = Math.floor(s / 60).toString().padStart(2, "0");
        const sec = (s % 60).toString().padStart(2, "0");
        return `${m}:${sec}`;
    };

    /* =====================
       REINICIAR CUANDO CAMBIA EL TIEMPO
    ===================== */
    useEffect(() => {
        setTimeLeft(restTime);
    }, [restTime]);

    /* =====================
       CUENTA ATRÁS
    ===================== */
    useEffect(() => {
        if (!resting) {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            return;
        }

        if (intervalRef.current) return;

        intervalRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(intervalRef.current!);
                    intervalRef.current = null;
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [resting]);

    return (
        <IonCard>
            <IonCardHeader>
                <IonCardTitle>Descanso</IonCardTitle>
            </IonCardHeader>

            <IonCardContent style={{ textAlign: "center" }}>
                <h1 style={{ color: "#eb445a", fontSize: 40 }}>
                    {formatTime(timeLeft)}
                </h1>

                <p style={{ opacity: 0.8 }}>
                    {resting ? "Descansando" : "Pausado"}
                </p>

                <IonButton
                    expand="block"
                    color="medium"
                    onClick={onTogglePause}
                >
                    {resting ? "Pausar" : "Reanudar"}
                </IonButton>
            </IonCardContent>
        </IonCard>
    );
};

export default RestPanel;
