
import { useState, useMemo } from "react";
import { environment } from "../environments/environment";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonMenuButton,
  IonContent,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonCard,
  IonCardContent,
  IonSpinner,
  IonSearchbar,
  IonButton,
  IonIcon,
  IonToast,
  useIonRouter,
  useIonViewWillEnter
} from "@ionic/react";

import {
  fitnessOutline,
  trophyOutline,
  personOutline
} from "ionicons/icons";

import "./Tab1.css";

interface Club {
  name: string;
}

interface Swimmer {
  id: number;
  firstname: string;
  lastname: string;
  gender: string;
  birthdate: string;
  club?: Club;
}

const Tab1: React.FC = () => {
  const [swimmers, setSwimmers] = useState<Swimmer[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const [selectedClub, setSelectedClub] = useState("all");
  const [search, setSearch] = useState("");

  const router = useIonRouter();

  // Actualizar cada vez que entramos en la pantalla
  useIonViewWillEnter(() => {
    loadSwimmers();
  });

  const loadSwimmers = async () => {
    setLoading(true);

    try {
      const response = await fetch(`${environment.api}/api/swimmers`);

      if (!response.ok) {
        throw new Error("Error al obtener nadadores");
      }

      const data: Swimmer[] = await response.json();
      setSwimmers(data);

    } catch (error) {
      console.error(error);
      setToast("No se pudieron cargar los nadadores");
    } finally {
      setLoading(false);
    }
  };

  // Clubes disponibles
  const clubs = useMemo(() => {
    return [
      ...new Set(
        swimmers
          .filter(s => s.club?.name)
          .map(s => s.club!.name)
      )
    ];
  }, [swimmers]);

  // Aplicar filtros automáticamente
  const filtered = useMemo(() => {
    let list = [...swimmers];

    if (selectedClub !== "all") {
      list = list.filter(
        s => s.club?.name === selectedClub
      );
    }

    if (search.trim()) {
      list = list.filter(s =>
        `${s.firstname} ${s.lastname}`
          .toLowerCase()
          .includes(search.toLowerCase())
      );
    }

    return list;
  }, [swimmers, selectedClub, search]);

  const goToPruebas = (id: number) => {
    router.push(`/pruebas/${id}`, "forward");
  };

  const goToCompeticiones = (id: number) => {
    router.push(`/competidor/${id}`, "forward");
  };

  return (
    <IonPage className="tab1-page">

      <IonHeader>
        <IonToolbar style={{ "--background": "#002147", color: "white" }}>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>

          <IonTitle>
            <IonIcon icon={personOutline} /> Nadadores
          </IonTitle>

          <IonButtons slot="end">
            <IonButton routerLink="/workout">
              Workout
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent>

        <div className="sticky-container">

          <IonItem className="selector-card">
            <IonLabel>Club</IonLabel>

            <IonSelect
             interface="popover"
interfaceOptions={{ cssClass: "club-popover" }}
              value={selectedClub}
              onIonChange={e => setSelectedClub(e.detail.value)}
            >
              <IonSelectOption value="all" >
                Todos
              </IonSelectOption>

              {clubs.map((club, i) => (
                <IonSelectOption key={i} value={club}>
                  {club}
                </IonSelectOption>
              ))}
            </IonSelect>
          </IonItem>

          <IonSearchbar
            value={search}
            placeholder="Buscar nadador..."
            onIonInput={e => setSearch(e.detail.value ?? "")}
          />

        </div>

        <div className="scroll-area">

          {loading && (
            <div className="center">
              <IonSpinner name="crescent" />
              <p>Cargando nadadores...</p>
            </div>
          )}

          {!loading && (
            <>
              <div className="table-desktop">
                <table className="swimmer-table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Género</th>
                      <th>Nacimiento</th>
                      <th>Club</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filtered.map(s => (
                      <tr key={s.id}>
                        <td>{s.firstname} {s.lastname}</td>
                        <td>{s.gender}</td>
                        <td>{s.birthdate}</td>
                        <td>{s.club?.name ?? "Sin club"}</td>

                        <td>
                          <div className="action-buttons">
                            <IonButton
                              size="small"
                              onClick={() => goToPruebas(s.id)}
                            >
                              Pruebas
                            </IonButton>

                            <IonButton
                              size="small"
                              color="secondary"
                              onClick={() => goToCompeticiones(s.id)}
                            >
                              Competiciones
                            </IonButton>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={5}>
                          No hay nadadores que coincidan.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="cards-mobile">
                {filtered.map(s => (
                  <IonCard key={s.id} className="swimmer-card">
                    <IonCardContent>
                      <h2 className="card-title">
                        {s.firstname} {s.lastname}
                      </h2>

                      <p><b>ID:</b> {s.id}</p>
                      <p><b>Género:</b> {s.gender}</p>
                      <p><b>Nacimiento:</b> {s.birthdate}</p>
                      <p><b>Club:</b> {s.club?.name ?? "Sin club"}</p>

                      <div className="btn-group">
                        <IonButton
                          expand="block"
                          onClick={() => goToPruebas(s.id)}
                        >
                          <IonIcon icon={fitnessOutline} slot="start" />
                          Pruebas
                        </IonButton>

                        <IonButton
                          expand="block"
                          color="secondary"
                          onClick={() => goToCompeticiones(s.id)}
                        >
                          <IonIcon icon={trophyOutline} slot="start" />
                          Competiciones
                        </IonButton>
                      </div>
                    </IonCardContent>
                  </IonCard>
                ))}
              </div>
            </>
          )}

        </div>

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

export default Tab1;
