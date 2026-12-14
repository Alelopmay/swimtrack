import {
    IonCard,
    IonCardContent,
    IonButton,
    IonIcon
} from "@ionic/react";

import {
    play,
    pause,
    refresh,
    stopwatch
} from "ionicons/icons";

import { useEffect, useRef, useState } from "react";

/* =====================
   PROPS
===================== */
type ChronoProps = {
    onSplit: (lapTime: number) => void;
    onTotal: (totalTime: number) => void;
};

/* =====================
   COMPONENTE
===================== */
const Chrono: React.FC<ChronoProps> = ({ onSplit, onTotal }) => {

    const [elapsedMs, setElapsedMs] = useState(0);
    const [running, setRunning] = useState(false);

    const startTimeRef = useRef<number | null>(null);
    const lastSplitRef = useRef(0);
    const intervalRef = useRef<any>(null);

    /* =====================
       TICK PRECISO
    ===================== */
    useEffect(() => {
        if (!running) return;

        startTimeRef.current = Date.now() - elapsedMs;

        intervalRef.current = setInterval(() => {
            setElapsedMs(Date.now() - (startTimeRef.current || 0));
        }, 30);

        return () => clearInterval(intervalRef.current);
    }, [running]);

    /* =====================
       FORMAT MM:SS.cc
    ===================== */
    const formatTime = (ms: number) => {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const centiseconds = Math.floor((ms % 1000) / 10);

        return `${minutes.toString().padStart(2, "0")}:${seconds
            .toString()
            .padStart(2, "0")}.${centiseconds.toString().padStart(2, "0")}`;
    };

    /* =====================
       SPLIT REAL
    ===================== */
    const handleSplit = () => {
        const lapTime = elapsedMs - lastSplitRef.current;
        lastSplitRef.current = elapsedMs;
        onSplit(lapTime);
    };

    /* =====================
       RESET = CIERRA SET
    ===================== */
    const reset = () => {
        if (elapsedMs > 0) {
            onTotal(elapsedMs);
        }

        setRunning(false);
        setElapsedMs(0);
        lastSplitRef.current = 0;
        startTimeRef.current = null;
    };

    return (
        <IonCard className="cronometro">
            <IonCardContent>

                <h1>{formatTime(elapsedMs)}</h1>
                <small>Cronómetro</small>

                <div className="cronobotones">

                    <IonButton onClick={() => setRunning(r => !r)}>
                        <IonIcon icon={running ? pause : play} />
                    </IonButton>

                    <IonButton disabled={!running} onClick={handleSplit}>
                        <IonIcon icon={stopwatch} />
                    </IonButton>

                    <IonButton onClick={reset}>
                        <IonIcon icon={refresh} />
                    </IonButton>

                </div>
            </IonCardContent>
        </IonCard>
    );
};

export default Chrono;
