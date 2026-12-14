
import { useState } from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonMenuButton,
  IonContent,
  IonSpinner,
  IonCard,
  IonCardContent,
  IonButton,
  IonIcon,
  IonToast,
  useIonViewWillEnter,
} from "@ionic/react";

import {
  calendarOutline,
  locationOutline,
  cloudUploadOutline
} from "ionicons/icons";

import { useHistory } from "react-router-dom";
import meetService from "../Service/MeetService";
import "./Tab2.css";

const Tab2: React.FC = () => {
  const [meets, setMeets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const [searchName, setSearchName] = useState("");
  const [searchDate, setSearchDate] = useState("");

  const history = useHistory();

  // Recargar al entrar en la pantalla
  useIonViewWillEnter(() => {
    loadMeets();
  });

  const loadMeets = async () => {
    setLoading(true);

    try {
      const data = await meetService.getAllMeets();
      setMeets(data);
    } catch (err) {
      console.error("Error cargando competiciones:", err);
      setToast("Error al cargar las competiciones");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "—";

    const d = new Date(dateString);

    return d.toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const filteredMeets = meets.filter((m) => {
    const nameMatch = m.name
      ?.toLowerCase()
      .includes(searchName.toLowerCase());

    const dateMatch = searchDate
      ? m.startDate?.startsWith(searchDate)
      : true;

    return nameMatch && dateMatch;
  });

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar style={{ "--background": "#002147", color: "white" }}>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>

          <IonTitle>Competiciones</IonTitle>

          <IonButtons slot="end">
            <IonButton
              fill="solid"
              color="success"
              onClick={() => history.push("/excel")}
            >
              <IonIcon icon={cloudUploadOutline} slot="start" />
              Excel
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <div className="filters-container">
          <input
            className="filter-input"
            type="text"
            placeholder="Buscar por nombre..."
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
          />

          <input
            className="filter-input"
            type="date"
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
          />
        </div>

        {loading && (
          <div style={{ textAlign: "center", marginTop: "40px" }}>
            <IonSpinner name="crescent" />
            <p>Cargando competiciones...</p>
          </div>
        )}

        {!loading && filteredMeets.length > 0 && (
          <div style={{ marginTop: "12px" }}>
            {filteredMeets.map((m) => (
              <IonCard
                key={m.id}
                button
                routerLink={`/meet/${m.id}`}
                className="meet-card"
                style={{
                  borderRadius: "18px",
                  boxShadow: "0px 4px 12px rgba(0,0,0,0.12)",
                  marginBottom: "18px",
                }}
              >
                <IonCardContent>
                  <h2
                    style={{
                      fontWeight: 700,
                      fontSize: "20px",
                      marginBottom: "12px",
                      color: "#0B3954",
                    }}
                  >
                    {m.name}
                  </h2>

                  <p style={{ display: "flex", alignItems: "center" }}>
                    <IonIcon
                      icon={locationOutline}
                      style={{ marginRight: "8px" }}
                    />
                    <strong>Ciudad:</strong>&nbsp;{m.city || "—"}
                  </p>

                  <p style={{ display: "flex", alignItems: "center" }}>
                    <IonIcon
                      icon={calendarOutline}
                      style={{ marginRight: "8px" }}
                    />
                    <strong>Inicio:</strong>&nbsp;
                    {formatDate(m.startDate)}
                  </p>
                </IonCardContent>
              </IonCard>
            ))}
          </div>
        )}

        {!loading && filteredMeets.length === 0 && (
          <p className="no-meets">
            No hay competiciones registradas.
          </p>
        )}

        <IonToast
          isOpen={!!toast}
          message={toast}
          duration={3000}
          color="danger"
          onDidDismiss={() => setToast("")}
        />
      </IonContent>
    </IonPage>
  );
};

export default Tab2;
