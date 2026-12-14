import { useEffect, useState } from "react";
import {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonButton,
    IonCard,
    IonCardContent,
    IonInput,
    IonItem,
    IonLabel,
    IonDatetime,
    IonToast,
    IonLoading,
    IonSegment,
    IonSegmentButton,
    IonList,
    IonItemDivider,
    IonText,
} from "@ionic/react";
import "./ExcelPage.css";

import competicionExcelService from "../Service/CompeticionExcelService";
import nadadorExcelService from "../Service/NadadorExcelService";

/* =========================
   TIPOS
========================== */
interface Competicion {
    id: number;
    nombre: string;
    fecha: string;
}

type Vista = "competicion" | "nadador" | "lista";

const ExcelPage: React.FC = () => {
    /* =========================
       UI STATE
    ========================== */
    const [vista, setVista] = useState<Vista>("competicion");
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState("");

    /* =========================
       COMPETICIONES
    ========================== */
    const [nombre, setNombre] = useState("");
    const [fecha, setFecha] = useState("");
    const [competiciones, setCompeticiones] = useState<Competicion[]>([]);

    /* =========================
       NADADOR
    ========================== */
    const [nadadorNombre, setNadadorNombre] = useState("");
    const [nadadorSexo, setNadadorSexo] = useState<"M" | "F">("M");
    const [nadadorFechaNacimiento, setNadadorFechaNacimiento] = useState("");
    const [nadadorTipoLicencia, setNadadorTipoLicencia] = useState("");

    /* =========================
       LOAD
    ========================== */
    useEffect(() => {
        loadCompeticiones();
    }, []);

    const loadCompeticiones = async () => {
        try {
            const data = await competicionExcelService.getAll();
            setCompeticiones(data);
        } catch {
            setToast("❌ Error cargando competiciones");
        }
    };

    /* =========================
       SAVE COMPETICIÓN
    ========================== */
    const saveCompeticion = async () => {
        if (!nombre.trim()) return setToast("El nombre es obligatorio");
        if (!fecha) return setToast("La fecha es obligatoria");

        setLoading(true);
        try {
            await competicionExcelService.create({ nombre, fecha });
            setNombre("");
            setFecha("");
            await loadCompeticiones();
            setToast("✅ Competición creada correctamente");
            setVista("lista");
        } catch {
            setToast("❌ Error al guardar la competición");
        } finally {
            setLoading(false);
        }
    };

    /* =========================
       SAVE NADADOR
    ========================== */
    const saveNadador = async () => {
        if (!nadadorNombre.trim())
            return setToast("El nombre es obligatorio");
        if (!nadadorFechaNacimiento)
            return setToast("La fecha de nacimiento es obligatoria");

        setLoading(true);
        try {
            await nadadorExcelService.create({
                nombre: nadadorNombre,
                sexo: nadadorSexo,
                fechaNacimiento: nadadorFechaNacimiento, // YYYY-MM-DD
                tipoLicencia: nadadorTipoLicencia,
            });

            setNadadorNombre("");
            setNadadorSexo("M");
            setNadadorFechaNacimiento("");
            setNadadorTipoLicencia("");

            setToast("✅ Nadador creado correctamente");
        } catch {
            setToast("❌ Error al crear el nadador");
        } finally {
            setLoading(false);
        }
    };

    /* =========================
       RENDER
    ========================== */
    return (
        <IonPage className="excel-page">
            <IonHeader>
                <IonToolbar className="excel-toolbar">
                    <IonButtons slot="start">
                        <IonBackButton defaultHref="/tab2" />
                    </IonButtons>
                    <IonTitle>Excel</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent className="ion-padding">
                {/* NAV EXCEL */}
                <IonSegment
                    value={vista}
                    onIonChange={e => setVista(e.detail.value as Vista)}
                >
                    <IonSegmentButton value="competicion">
                        Competición
                    </IonSegmentButton>
                    <IonSegmentButton value="nadador">
                        Nadador
                    </IonSegmentButton>
                    <IonSegmentButton value="lista">
                        Lista
                    </IonSegmentButton>
                </IonSegment>

                {/* ================= COMPETICIÓN ================= */}
                {vista === "competicion" && (
                    <IonCard className="excel-card">
                        <IonCardContent>
                            <IonText>
                                <h2>➕ Nueva competición</h2>
                            </IonText>

                            <IonItem className="excel-item">
                                <IonLabel position="stacked">Nombre</IonLabel>
                                <IonInput
                                    value={nombre}
                                    onIonChange={e =>
                                        setNombre(e.detail.value ?? "")
                                    }
                                />
                            </IonItem>

                            <IonItem className="excel-item">
                                <IonLabel position="stacked">Fecha</IonLabel>
                                <IonDatetime
                                    presentation="date"
                                    value={fecha}
                                    onIonChange={e =>
                                        setFecha(e.detail.value as string)
                                    }
                                />
                            </IonItem>

                            <IonButton
                                expand="block"
                                className="excel-button"
                                onClick={saveCompeticion}
                            >
                                Guardar competición
                            </IonButton>
                        </IonCardContent>
                    </IonCard>
                )}

                {/* ================= NADADOR ================= */}
                {vista === "nadador" && (
                    <IonCard className="excel-card">
                        <IonCardContent>
                            <IonText>
                                <h2>🏊 Nuevo nadador</h2>
                            </IonText>

                            <IonItem className="excel-item">
                                <IonLabel position="stacked">Nombre</IonLabel>
                                <IonInput
                                    value={nadadorNombre}
                                    onIonChange={e =>
                                        setNadadorNombre(
                                            e.detail.value ?? ""
                                        )
                                    }
                                />
                            </IonItem>

                            <IonItem className="excel-item">
                                <IonLabel position="stacked">Sexo</IonLabel>
                                <IonSegment
                                    value={nadadorSexo}
                                    onIonChange={e =>
                                        setNadadorSexo(
                                            e.detail.value as "M" | "F"
                                        )
                                    }
                                >
                                    <IonSegmentButton value="M">
                                        Masculino
                                    </IonSegmentButton>
                                    <IonSegmentButton value="F">
                                        Femenino
                                    </IonSegmentButton>
                                </IonSegment>
                            </IonItem>

                            <IonItem className="excel-item">
                                <IonLabel position="stacked">
                                    Fecha de nacimiento
                                </IonLabel>
                                <IonDatetime
                                    presentation="date"
                                    value={nadadorFechaNacimiento}
                                    onIonChange={e =>
                                        setNadadorFechaNacimiento(
                                            e.detail.value as string
                                        )
                                    }
                                />
                            </IonItem>

                            <IonItem className="excel-item">
                                <IonLabel position="stacked">
                                    Tipo de licencia
                                </IonLabel>
                                <IonInput
                                    value={nadadorTipoLicencia}
                                    onIonChange={e =>
                                        setNadadorTipoLicencia(
                                            e.detail.value ?? ""
                                        )
                                    }
                                />
                            </IonItem>

                            <IonButton
                                expand="block"
                                className="excel-button"
                                onClick={saveNadador}
                            >
                                Guardar nadador
                            </IonButton>
                        </IonCardContent>
                    </IonCard>
                )}

                {/* ================= LISTA ================= */}
                {vista === "lista" && (
                    <IonCard className="excel-card">
                        <IonCardContent>
                            <IonText>
                                <h2>📊 Competiciones</h2>
                            </IonText>

                            <IonList className="excel-list">
                                {competiciones.map(c => (
                                    <IonItem
                                        key={c.id}
                                        routerLink={`/info-excel/${c.id}`}
                                        detail
                                    >
                                        {c.nombre}
                                    </IonItem>
                                ))}

                                {competiciones.length === 0 && (
                                    <IonItem>
                                        No hay competiciones creadas
                                    </IonItem>
                                )}
                            </IonList>
                        </IonCardContent>
                    </IonCard>
                )}

                <IonLoading isOpen={loading} />
                <IonToast
                    isOpen={!!toast}
                    message={toast}
                    duration={2000}
                    onDidDismiss={() => setToast("")}
                />
            </IonContent>
        </IonPage>
    );
};

export default ExcelPage;
