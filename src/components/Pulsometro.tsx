import {
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonButton,
    IonText
} from "@ionic/react";
import { BleClient } from "@capacitor-community/bluetooth-le";
import { useState } from "react";

/* ===============================
   UUIDs COMPLETOS (128-bit)
=============================== */
const HEART_RATE_SERVICE = "0000180d-0000-1000-8000-00805f9b34fb";
const HEART_RATE_MEASUREMENT = "00002a37-0000-1000-8000-00805f9b34fb";

const Pulsometro: React.FC = () => {
    const [hr, setHr] = useState<number | null>(null);
    const [connected, setConnected] = useState(false);
    const [loading, setLoading] = useState(false);
    const [deviceId, setDeviceId] = useState<string | null>(null);

    /* ===============================
       Conectar Bluetooth
    =============================== */
    const connectBluetooth = async () => {
        try {
            setLoading(true);

            await BleClient.initialize();

            const device = await BleClient.requestDevice({
                services: [HEART_RATE_SERVICE],
            });

            await BleClient.connect(device.deviceId);
            setDeviceId(device.deviceId);
            setConnected(true);

            await BleClient.startNotifications(
                device.deviceId,
                HEART_RATE_SERVICE,
                HEART_RATE_MEASUREMENT,
                (value) => {
                    const data = new Uint8Array(value.buffer);

                    /*
                      Byte 0 = flags
                      Byte 1 = HR (si 8-bit)
                    */
                    const flags = data[0];
                    const hrValue =
                        flags & 0x01
                            ? data[1] | (data[2] << 8) // 16-bit
                            : data[1]; // 8-bit

                    setHr(hrValue);
                }
            );
        } catch (err) {
            console.error("Error Bluetooth:", err);
            alert("No se pudo conectar al pulsómetro");
        } finally {
            setLoading(false);
        }
    };

    /* ===============================
       Desconectar
    =============================== */
    const disconnectBluetooth = async () => {
        if (!deviceId) return;

        await BleClient.disconnect(deviceId);
        setConnected(false);
        setHr(null);
        setDeviceId(null);
    };

    return (
        <IonCard>
            <IonCardHeader>
                <IonCardTitle>❤️ Pulsómetro</IonCardTitle>
            </IonCardHeader>

            <IonCardContent style={{ textAlign: "center" }}>
                {!connected ? (
                    <IonButton
                        expand="block"
                        onClick={connectBluetooth}
                        disabled={loading}
                    >
                        {loading ? "Conectando..." : "Conectar Bluetooth"}
                    </IonButton>
                ) : (
                    <IonButton
                        expand="block"
                        color="danger"
                        onClick={disconnectBluetooth}
                    >
                        Desconectar
                    </IonButton>
                )}

                <IonText color="primary">
                    <h2 style={{ marginTop: 20 }}>
                        {hr !== null ? `${hr} BPM` : "Sin datos"}
                    </h2>
                </IonText>

                {connected && (
                    <IonText color="success">
                        <p>Dispositivo conectado</p>
                    </IonText>
                )}
            </IonCardContent>
        </IonCard>
    );
};

export default Pulsometro;
