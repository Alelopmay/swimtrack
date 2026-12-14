
import React, { useEffect, useState } from "react";
import { Redirect, Route } from "react-router-dom";
import {
    IonApp,
    IonIcon,
    IonLabel,
    IonRouterOutlet,
    IonTabBar,
    IonTabButton,
    IonTabs,
    IonLoading,
    IonToast,
    setupIonicReact,
} from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";

import {
    peopleOutline,
    trophyOutline,
    podiumOutline,
    cloudUploadOutline,
} from "ionicons/icons";
import "./Service/globalFetch";
import Tab1 from "./pages/Tab1";
import Tab2 from "./pages/Tab2";
import Tab3 from "./pages/Tab3";
import Tab5 from "./pages/Tab5";
import ExcelPage from "./pages/ExcelPage";
import PruebasNadador from "./pages/PruebasNadador";
import RakinDePruebas from "./pages/RankingDePrueba";
import InfoExcelPage from "./pages/InfoExcelPage";
import Meet from "./pages/Meet";
import WorkoutPage from "./pages/WorkoutPage";

import "./chartSetup";

import "@ionic/react/css/core.css";
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";
import "@ionic/react/css/padding.css";
import "@ionic/react/css/float-elements.css";
import "@ionic/react/css/text-alignment.css";
import "@ionic/react/css/text-transformation.css";
import "@ionic/react/css/flex-utils.css";
import "@ionic/react/css/display.css";
import "@ionic/react/css/palettes/dark.system.css";

import "./theme/variables.css";

setupIonicReact();

interface ToastState {
    open: boolean;
    message: string;
    color: "success" | "danger" | "warning" | "primary";
}

const App: React.FC = () => {
    const [loadingCount, setLoadingCount] = useState(0);

    const [toast, setToast] = useState<ToastState>({
        open: false,
        message: "",
        color: "primary",
    });

    useEffect(() => {
        const handleLoading = (event: Event) => {
            const customEvent = event as CustomEvent;
            setLoadingCount(customEvent.detail?.active ?? 0);
        };

        const handleToast = (event: Event) => {
            const customEvent = event as CustomEvent;

            setToast({
                open: true,
                message: customEvent.detail?.message ?? "Operación finalizada",
                color: customEvent.detail?.color ?? "primary",
            });
        };

        window.addEventListener("app:loading", handleLoading);
        window.addEventListener("app:toast", handleToast);

        return () => {
            window.removeEventListener("app:loading", handleLoading);
            window.removeEventListener("app:toast", handleToast);
        };
    }, []);

    return (
        <IonApp>
            <IonReactRouter>
                <IonTabs>
                    <IonRouterOutlet>
                        <Route exact path="/tab1" component={Tab1} />
                        <Route exact path="/tab2" component={Tab2} />
                        <Route exact path="/tab3" component={Tab3} />
                        <Route exact path="/tab5" component={Tab5} />

                        <Route exact path="/pruebas/:id" component={PruebasNadador} />
                        <Route exact path="/workout" component={WorkoutPage} />

                        <Route
                            exact
                            path="/ranking/:distance/:stroke/:gender/:pool"
                            component={RakinDePruebas}
                        />

                        <Route exact path="/meet/:id" component={Meet} />
                        <Route exact path="/excel" component={ExcelPage} />
                        <Route
                            exact
                            path="/info-excel/:id"
                            component={InfoExcelPage}
                        />

                        <Route exact path="/">
                            <Redirect to="/tab1" />
                        </Route>
                    </IonRouterOutlet>

                    <IonTabBar slot="bottom">
                        <IonTabButton tab="tab1" href="/tab1">
                            <IonIcon icon={peopleOutline} />
                            <IonLabel>Nadadores</IonLabel>
                        </IonTabButton>

                        <IonTabButton tab="tab2" href="/tab2">
                            <IonIcon icon={trophyOutline} />
                            <IonLabel>Competiciones</IonLabel>
                        </IonTabButton>

                        <IonTabButton tab="tab3" href="/tab3">
                            <IonIcon icon={podiumOutline} />
                            <IonLabel>Ranking</IonLabel>
                        </IonTabButton>

                        <IonTabButton tab="tab5" href="/tab5">
                            <IonIcon icon={cloudUploadOutline} />
                            <IonLabel>Importar</IonLabel>
                        </IonTabButton>
                    </IonTabBar>
                </IonTabs>
            </IonReactRouter>

            <IonLoading
                isOpen={loadingCount > 0}
                message="Procesando..."
                spinner="crescent"
                backdropDismiss={false}
            />

            <IonToast
                isOpen={toast.open}
                message={toast.message}
                color={toast.color}
                duration={3000}
                position="top"
                onDidDismiss={() =>
                    setToast(previous => ({ ...previous, open: false }))
                }
            />
        </IonApp>
    );
};

export default App;
