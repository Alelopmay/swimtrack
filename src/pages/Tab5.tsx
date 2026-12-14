
import { useRef, useState } from "react";
import {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonSpinner,
    IonButtons,
    IonMenuButton,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonText,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonLoading,
    IonIcon
} from "@ionic/react";

import { closeCircleOutline, documentOutline } from "ionicons/icons";

import "./Tab5.css";
import lenexService from "../Service/LenexSevice";

type ClubMode = "montilla" | "manual" | "all";

interface LenexPreview {
    meet: any;
    clubs: any[];
    athletes: any[];
    events: any[];
    results: any[];
}

const Tab5 = () => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploadResult, setUploadResult] = useState("");
    const [previewData, setPreviewData] = useState<LenexPreview | null>(null);

    const [loadingPreview, setLoadingPreview] = useState(false);
    const [loadingUpload, setLoadingUpload] = useState(false);

    const [clubMode, setClubMode] = useState<ClubMode>("montilla");
    const [availableClubs, setAvailableClubs] = useState<string[]>([]);
    const [selectedClubs, setSelectedClubs] = useState<string[]>([]);

    const isBusy = loadingPreview || loadingUpload;

    /* ===============================
       SELECCIÓN DE ARCHIVO
    =============================== */
    const onFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const validExtensions = [".lxf", ".lef", ".lenex", ".xml"];
        const fileName = file.name.toLowerCase();

        const isValid = validExtensions.some(ext => fileName.endsWith(ext));

        if (!isValid) {
            setUploadResult(
                "Archivo no válido. Selecciona un archivo LENEX (.lxf, .lef, .lenex o .xml)."
            );
            setSelectedFile(null);
            setPreviewData(null);
            setAvailableClubs([]);
            setSelectedClubs([]);

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            return;
        }

        setSelectedFile(file);
        setUploadResult(`Archivo seleccionado: ${file.name}`);
        setPreviewData(null);
        setAvailableClubs([]);
        setSelectedClubs([]);
    };

    /* ===============================
       LIMPIAR ARCHIVO
    =============================== */
    const clearFile = () => {
        setSelectedFile(null);
        setPreviewData(null);
        setAvailableClubs([]);
        setSelectedClubs([]);
        setUploadResult("");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    /* ===============================
       PREVISUALIZACIÓN
    =============================== */
    const preview = async () => {
        if (!selectedFile || isBusy) return;

        try {
            setLoadingPreview(true);
            setUploadResult("Procesando archivo LENEX...");

            const data = await lenexService.previewFile(selectedFile);

            const normalized: LenexPreview = {
                meet: data?.meet || {},
                clubs: Array.isArray(data?.clubs) ? data.clubs : [],
                athletes: Array.isArray(data?.athletes) ? data.athletes : [],
                events: Array.isArray(data?.events) ? data.events : [],
                results: Array.isArray(data?.results) ? data.results : []
            };

            setPreviewData(normalized);

            const clubsFound = normalized.clubs
                .map((club: any) => club?.name)
                .filter(
                    (name: any): name is string =>
                        typeof name === "string" && name.trim().length > 0
                );

            const uniqueClubs = Array.from(new Set(clubsFound)).sort(
                (a, b) => a.localeCompare(b, "es")
            );

            setAvailableClubs(uniqueClubs);

            // Limpiar selección manual anterior
            setSelectedClubs([]);

            setUploadResult(
                `Previsualización completada correctamente. ${normalized.clubs.length} clubs encontrados.`
            );
        } catch (error: any) {
            console.error("Error en la previsualización LENEX:", error);

            setPreviewData(null);

            setUploadResult(
                "Error al previsualizar: " +
                (error?.message || "Error desconocido")
            );
        } finally {
            setLoadingPreview(false);
        }
    };

    /* ===============================
       CAMBIO DE MODO
    =============================== */
    const handleClubModeChange = (value: ClubMode) => {
        setClubMode(value);

        if (value !== "manual") {
            setSelectedClubs([]);
        }
    };

    /* ===============================
       SUBIR ARCHIVO
    =============================== */
    const upload = async () => {
        if (!selectedFile || !previewData || isBusy) return;

        if (clubMode === "manual" && selectedClubs.length === 0) {
            setUploadResult(
                "Selecciona al menos un club para realizar la importación manual."
            );
            return;
        }

        try {
            setLoadingUpload(true);
            setUploadResult("Subiendo archivo LENEX al servidor...");

            const result = await lenexService.uploadFile(
                selectedFile,
                clubMode,
                selectedClubs
            );

            setUploadResult(
                typeof result === "string"
                    ? result
                    : "Importación completada correctamente."
            );
        } catch (error: any) {
            console.error("Error al subir LENEX:", error);

            setUploadResult(
                "Error al subir el archivo: " +
                (error?.message || "Error desconocido")
            );
        } finally {
            setLoadingUpload(false);
        }
    };

    return (
        <IonPage className="tab5-page">
            <IonHeader>
                <IonToolbar color="primary">
                    <IonButtons slot="start">
                        <IonMenuButton />
                    </IonButtons>

                    <IonTitle>Importar LENEX</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent className="ion-padding tab5-content">

                {/* =====================================
                    OPCIONES DE IMPORTACIÓN
                ===================================== */}
                <IonCard className="tab5-card">
                    <IonCardHeader>
                        <IonCardTitle>
                            Opciones de importación
                        </IonCardTitle>
                    </IonCardHeader>

                    <IonCardContent>
                        <IonItem className="tab5-item" lines="full">
                            <IonLabel position="stacked">
                                Modo de importación
                            </IonLabel>

                            <IonSelect
                                interface="popover"
                                interfaceOptions={{
                                    cssClass: "tab5-select-popover"
                                }}
                                value={clubMode}
                                placeholder="Selecciona un modo"
                                disabled={isBusy}
                                onIonChange={e =>
                                    handleClubModeChange(e.detail.value as ClubMode)
                                }
                            >
                                <IonSelectOption value="montilla">
                                    Solo Montilla
                                </IonSelectOption>

                                <IonSelectOption value="manual">
                                    Selección manual de clubs
                                </IonSelectOption>

                                <IonSelectOption value="all">
                                    Todos los clubs
                                </IonSelectOption>
                            </IonSelect>
                        </IonItem>

                        {clubMode === "manual" && (
                            <IonItem className="tab5-item" lines="none">
                                <IonLabel position="stacked">
                                    Clubs que se importarán
                                </IonLabel>

                                <IonSelect
                                    interface="popover"
                                    interfaceOptions={{
                                        cssClass: "tab5-select-popover"
                                    }}
                                    multiple
                                    value={selectedClubs}
                                    placeholder={
                                        previewData
                                            ? "Selecciona uno o varios clubs"
                                            : "Primero previsualiza el archivo"
                                    }
                                    disabled={
                                        !previewData ||
                                        availableClubs.length === 0 ||
                                        isBusy
                                    }
                                    onIonChange={e =>
                                        setSelectedClubs(e.detail.value || [])
                                    }
                                >
                                    {availableClubs.map(club => (
                                        <IonSelectOption
                                            key={club}
                                            value={club}
                                        >
                                            {club}
                                        </IonSelectOption>
                                    ))}
                                </IonSelect>
                            </IonItem>
                        )}

                        {clubMode === "manual" && previewData && (
                            <IonText color="medium">
                                <p className="tab5-help">
                                    {availableClubs.length === 0
                                        ? "No se han encontrado clubs en el archivo."
                                        : `${selectedClubs.length} de ${availableClubs.length} clubs seleccionados.`}
                                </p>
                            </IonText>
                        )}
                    </IonCardContent>
                </IonCard>

                {/* =====================================
                    SELECCIÓN DEL ARCHIVO
                ===================================== */}
                <IonCard className="tab5-card">
                    <IonCardHeader>
                        <IonCardTitle>
                            Archivo LENEX
                        </IonCardTitle>
                    </IonCardHeader>

                    <IonCardContent>
                        <div className="tab5-file-area">
                            <IonIcon
                                icon={documentOutline}
                                className="tab5-file-icon"
                            />

                            <p className="tab5-file-description">
                                Selecciona un archivo de competición LENEX.
                            </p>

                            <p className="tab5-file-formats">
                                Formatos admitidos: .lxf, .lef, .lenex y .xml
                            </p>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".lxf,.lef,.lenex,.xml"
                                onChange={onFileSelected}
                                disabled={isBusy}
                                className="tab5-file-input"
                            />
                        </div>

                        {selectedFile && (
                            <div className="tab5-selected-file">
                                <div>
                                    <strong>Archivo seleccionado</strong>
                                    <p>{selectedFile.name}</p>
                                    <small>
                                        {(selectedFile.size / 1024).toFixed(1)} KB
                                    </small>
                                </div>

                                <IonButton
                                    fill="clear"
                                    color="danger"
                                    onClick={clearFile}
                                    disabled={isBusy}
                                    aria-label="Eliminar archivo seleccionado"
                                >
                                    <IonIcon
                                        icon={closeCircleOutline}
                                        slot="icon-only"
                                    />
                                </IonButton>
                            </div>
                        )}

                        <IonButton
                            expand="block"
                            className="tab5-primary-button"
                            onClick={preview}
                            disabled={!selectedFile || isBusy}
                        >
                            {loadingPreview ? (
                                <>
                                    <IonSpinner name="crescent" />
                                    <span className="tab5-button-text">
                                        Procesando...
                                    </span>
                                </>
                            ) : (
                                "Previsualizar archivo"
                            )}
                        </IonButton>
                    </IonCardContent>
                </IonCard>

                {/* =====================================
                    MENSAJE DE ESTADO
                ===================================== */}
                {uploadResult && (
                    <IonCard className="tab5-card tab5-status-card">
                        <IonCardContent>
                            <IonText color="dark">
                                <p className="tab5-status-message">
                                    {uploadResult}
                                </p>
                            </IonText>
                        </IonCardContent>
                    </IonCard>
                )}

                {/* =====================================
                    PREVISUALIZACIÓN
                ===================================== */}
                {previewData && (
                    <>
                        {/* DATOS DE LA COMPETICIÓN */}
                        <IonCard className="tab5-card">
                            <IonCardHeader>
                                <IonCardTitle>
                                    Datos de la competición
                                </IonCardTitle>
                            </IonCardHeader>

                            <IonCardContent>
                                <div className="tab5-data-row">
                                    <strong>Nombre:</strong>
                                    <span>
                                        {previewData.meet.name || "No disponible"}
                                    </span>
                                </div>

                                <div className="tab5-data-row">
                                    <strong>Ciudad:</strong>
                                    <span>
                                        {previewData.meet.city || "No disponible"}
                                    </span>
                                </div>

                                <div className="tab5-data-row">
                                    <strong>Fechas:</strong>
                                    <span>
                                        {previewData.meet.start || "?"}
                                        {" → "}
                                        {previewData.meet.end || "?"}
                                    </span>
                                </div>

                                <div className="tab5-data-row">
                                    <strong>Piscina:</strong>
                                    <span>
                                        {previewData.meet.poolType || "No disponible"}
                                        {" ("}
                                        {previewData.meet.poolLength || "?"} m
                                        {")"}
                                    </span>
                                </div>
                            </IonCardContent>
                        </IonCard>

                        {/* RESUMEN */}
                        <IonCard className="tab5-card">
                            <IonCardHeader>
                                <IonCardTitle>
                                    Resumen del archivo
                                </IonCardTitle>
                            </IonCardHeader>

                            <IonCardContent>
                                <div className="tab5-summary-grid">
                                    <div className="tab5-summary-item">
                                        <strong>{previewData.clubs.length}</strong>
                                        <span>Clubs</span>
                                    </div>

                                    <div className="tab5-summary-item">
                                        <strong>{previewData.athletes.length}</strong>
                                        <span>Nadadores</span>
                                    </div>

                                    <div className="tab5-summary-item">
                                        <strong>{previewData.events.length}</strong>
                                        <span>Pruebas</span>
                                    </div>

                                    <div className="tab5-summary-item">
                                        <strong>{previewData.results.length}</strong>
                                        <span>Resultados</span>
                                    </div>
                                </div>
                            </IonCardContent>
                        </IonCard>

                        {/* LISTADO DE CLUBS */}
                        <IonCard className="tab5-card">
                            <IonCardHeader>
                                <IonCardTitle>
                                    Clubs encontrados ({previewData.clubs.length})
                                </IonCardTitle>
                            </IonCardHeader>

                            <IonCardContent>
                                {previewData.clubs.length > 0 ? (
                                    <IonList className="tab5-club-list">
                                        {previewData.clubs.map(
                                            (club: any, index: number) => (
                                                <IonItem
                                                    key={club.id || club.code || `${club.name}-${index}`}
                                                >
                                                    <IonLabel>
                                                        {club.name || "Club sin nombre"}
                                                    </IonLabel>
                                                </IonItem>
                                            )
                                        )}
                                    </IonList>
                                ) : (
                                    <IonText color="medium">
                                        No se han encontrado clubs.
                                    </IonText>
                                )}
                            </IonCardContent>
                        </IonCard>

                        {/* =====================================
                            BOTÓN DE IMPORTACIÓN
                        ===================================== */}
                        <IonButton
                            expand="block"
                            color="success"
                            className="tab5-upload-button"
                            onClick={upload}
                            disabled={
                                isBusy ||
                                !selectedFile ||
                                (clubMode === "manual" && selectedClubs.length === 0)
                            }
                        >
                            {loadingUpload ? (
                                <>
                                    <IonSpinner name="crescent" />
                                    <span className="tab5-button-text">
                                        Subiendo al servidor...
                                    </span>
                                </>
                            ) : (
                                "Subir al servidor"
                            )}
                        </IonButton>
                    </>
                )}

                <IonLoading
                    isOpen={loadingUpload}
                    message="Subiendo archivo LENEX..."
                    backdropDismiss={false}
                />
            </IonContent>
        </IonPage>
    );
};

export default Tab5;
