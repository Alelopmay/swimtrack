import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonBackButton,
    IonSpinner,
    IonText,
    IonButton,
} from "@ionic/react";

import competicionExcelService from "../Service/CompeticionExcelService";
import nadadorExcelService from "../Service/NadadorExcelService";
import nadadorCompeticionExcelService from "../Service/NadadorCompeticionExcelService";
import pruebaExcelService from "../Service/PruebaExcel";
import nadadorPruebaExcelService from "../Service/NadadorPruebaExcelService";
import "./InfoExcelPage.css"
import AddNadadoresModal from "../components/AddNadadoresModal";
/* =========================
   CONSTANTES
========================== */
const PRUEBAS = [
    "50 m libres", "100 m libres", "200 m libres", "400 m libres",
    "800 m libres", "1500 m libres",
    "50 m espalda", "100 m espalda", "200 m espalda",
    "50 m braza", "100 m braza", "200 m braza",
    "50 m mariposa", "100 m mariposa", "200 m mariposa",
    "200 m estilos", "400 m estilos",
];
const toLocalDateString = (timestamp: string) => {
    const d = new Date(Number(timestamp));
    return d.toISOString().split("T")[0]; // YYYY-MM-DD
};


/* =========================
   TIPOS
========================== */
interface NadadorCompeticionDTO {
    id: number;            // id relación nadador_competicion
    nadadorId: number;     // id real del nadador
    nombre: string;
    sexo: string;
    fechaNacimiento: string;
    tipoLicencia: string;
    participa: boolean;
    pruebas: string[];
}

/* =========================
   HELPERS
========================== */
const cellStyle: React.CSSProperties = {
    padding: 8,
    borderRight: "1px solid #ccc",
    borderBottom: "1px solid #ccc",
    background: "#fff",
    fontSize: 14,
    display: "flex",
    alignItems: "center",
};

const calcularEdad = (nac: Date, ref: Date) => {
    let edad = ref.getFullYear() - nac.getFullYear();
    const m = ref.getMonth() - nac.getMonth();
    if (m < 0 || (m === 0 && ref.getDate() < nac.getDate())) edad--;
    return edad;
};

const getCategoria = (fechaNacimiento: string, fechaCompeticion: number) => {
    const edad = calcularEdad(new Date(Number(fechaNacimiento)), new Date(fechaCompeticion));
    if (edad <= 10) return "Benjamín";
    if (edad <= 12) return "Alevín";
    if (edad <= 14) return "Infantil";
    if (edad <= 16) return "Junior";
    return "Senior";
};
const FILTROS_KEY = "infoExcelFiltros";

/* =========================
   PAGE
========================== */
const InfoExcelPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [competicion, setCompeticion] = useState<any>(null);
    const [nadadores, setNadadores] = useState<NadadorCompeticionDTO[]>([]);
    const [pruebasIniciales, setPruebasIniciales] =
        useState<Record<number, string[]>>({});
    const [loading, setLoading] = useState(false);
    const [openAddModal, setOpenAddModal] = useState(false);

    const [saving, setSaving] = useState(false);
    const [filtro, setFiltro] = useState<FiltroInfoExcel>(() => {
        const saved = localStorage.getItem(FILTROS_KEY);
        return saved
            ? (JSON.parse(saved) as FiltroInfoExcel)
            : {
                categoria: "",
                sexo: "",
                participa: "",
                prueba: "",
            };
    });

    useEffect(() => {
        localStorage.setItem(FILTROS_KEY, JSON.stringify(filtro));
    }, [filtro]);

  const fechaCompeticion = useMemo(() => {
    return competicion?.fecha
        ? new Date(competicion.fecha).getTime()
        : Date.now();
}, [competicion]);

    /* =========================
       FILTRADO
    ========================== */
    const nadadoresFiltrados = useMemo(() => {
        return nadadores.filter(n => {
            const categoria = getCategoria(n.fechaNacimiento, fechaCompeticion);

            if (filtro.categoria && categoria !== filtro.categoria) return false;
            if (filtro.sexo && n.sexo !== filtro.sexo) return false;
            if (filtro.participa && String(n.participa) !== filtro.participa) return false;
            if (filtro.prueba && !n.pruebas.includes(filtro.prueba)) return false;

            return true;
        });
    }, [nadadores, filtro, fechaCompeticion]);


    /* =========================
       LOAD DATA
    ========================== */
    const loadData = async () => {
        setLoading(true);
        try {
            const res = await competicionExcelService.getNadadoresCompletos(+id);

            // 👉 guardamos la competición
            setCompeticion(res.competicion);

            const normalizados: NadadorCompeticionDTO[] = res.nadadores.map((n: any) => ({
                ...n,
                participa:
                    n.participa === true ||
                    n.participa === 1 ||
                    n.participa === "true",
                pruebas: Array.isArray(n.pruebas) ? n.pruebas : [],
            }));

            const iniciales: Record<number, string[]> = {};
            normalizados.forEach(n => {
                iniciales[n.nadadorId] = [...n.pruebas];
            });

            console.log("📦 Pruebas iniciales:", iniciales);

            setPruebasIniciales(iniciales);
            setNadadores(normalizados);
        } catch (e) {
            console.error(e);
            alert("❌ Error al cargar la competición");
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        loadData();
    }, [id]);

    /* =========================
       UPDATE NADADOR
    ========================== */
    const updateLocal = (
        relacionId: number,
        field: keyof NadadorCompeticionDTO,
        value: any
    ) => {
        setNadadores(ns =>
            ns.map(n => (n.id === relacionId ? { ...n, [field]: value } : n))
        );
    };

    const persistNadador = async (nadadorId: number) => {
        const n = nadadores.find(x => x.nadadorId === nadadorId);
        if (!n) return;

        try {
            await nadadorExcelService.update(nadadorId, {
                nombre: n.nombre,
                sexo: n.sexo,
                fechaNacimiento: toLocalDateString(n.fechaNacimiento), // 👈 FIX
                tipoLicencia: n.tipoLicencia,
            });
        } catch {
            alert("❌ Error al guardar el nadador");
            loadData();
        }
    };


    /* =========================
       PARTICIPA
    ========================== */
    const toggleParticipa = async (relacionId: number, nuevoValor: boolean) => {
        const prev = [...nadadores];

        setNadadores(ns =>
            ns.map(n =>
                n.id === relacionId ? { ...n, participa: nuevoValor } : n
            )
        );

        try {
            await nadadorCompeticionExcelService.update(relacionId, {
                participa: nuevoValor,
            });
        } catch {
            alert("❌ Error al actualizar participa");
            setNadadores(prev);
        }
    };

    /* =========================
       PRUEBAS
    ========================== */
    const updatePrueba = (relacionId: number, i: number, v: string) =>
        setNadadores(ns =>
            ns.map(n =>
                n.id === relacionId
                    ? { ...n, pruebas: n.pruebas.map((p, j) => j === i ? v : p) }
                    : n
            )
        );

    const addPrueba = (relacionId: number) =>
        setNadadores(ns =>
            ns.map(n =>
                n.id === relacionId ? { ...n, pruebas: [...n.pruebas, ""] } : n
            )
        );

    const removePrueba = async (relacionId: number, i: number) => {
        const n = nadadores.find(x => x.id === relacionId);
        const nombre = n?.pruebas[i];
        if (!nombre) return;

        try {
            const pruebas = await pruebaExcelService.getAll();
            const p = pruebas.find((x: any) =>
                x.nombre.toLowerCase() === nombre.toLowerCase()
            );

            if (p && n) {
                await nadadorPruebaExcelService.deleteByNadadorAndPrueba(
                    n.nadadorId,
                    p.id
                );
            }

            setNadadores(ns =>
                ns.map(x =>
                    x.id === relacionId
                        ? { ...x, pruebas: x.pruebas.filter((_, j) => j !== i) }
                        : x
                )
            );
        } catch {
            alert("❌ Error al borrar la prueba");
        }
    };

    const getOrCreatePrueba = async (nombre: string) => {
        const pruebas = await pruebaExcelService.getAll();
        return (
            pruebas.find((p: any) => p.nombre.toLowerCase() === nombre.toLowerCase()) ??
            pruebaExcelService.create({ nombre })
        );
    };

    /* =========================
       GUARDAR PRUEBAS (FIX)
    ========================== */
    const savePruebas = async () => {
        setSaving(true);

        const creadas: { nadadorId: number; prueba: string }[] = [];

        try {
            for (const n of nadadores) {
                const originales = pruebasIniciales[n.nadadorId] || [];

                for (const nombre of n.pruebas.filter(p => p.trim())) {
                    if (originales.includes(nombre)) continue;

                    const p = await getOrCreatePrueba(nombre);

                    await nadadorPruebaExcelService.create({
                        nadador: { id: n.nadadorId },
                        prueba: { id: p.id },
                        participa: true,
                    });

                    creadas.push({
                        nadadorId: n.nadadorId,
                        prueba: nombre,
                    });
                }
            }

            console.log("🆕 Pruebas creadas:", creadas);

            alert("✅ Pruebas guardadas correctamente");
            loadData();
        } catch {
            alert("❌ Error al guardar pruebas");
        } finally {
            setSaving(false);
        }
    };

    /* =========================
       RENDER
    ========================== */
    return (
        <IonPage>
            <IonHeader>
                <IonToolbar color="success">
                    <IonButtons slot="start">
                        <IonBackButton defaultHref="/tab2" />
                    </IonButtons>
                    <IonTitle>Info Excel</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent className="ion-padding excel-page">
                <IonText>
                    <h2 className="excel-title">
                        🏆 {competicion?.nombre ?? "Competición"} #{competicion?.id ?? id}
                    </h2>
                    {competicion?.fecha && (
                        <p className="excel-date">
                            📅 {new Date(competicion.fecha).toLocaleDateString()}
                        </p>
                    )}
                </IonText>

                {/* 🔍 FILTROS */}
                <div className="excel-filters">
                    <select
                        value={filtro.categoria}
                        onChange={e => setFiltro(f => ({ ...f, categoria: e.target.value }))}
                    >
                        <option value="">Todas las categorías</option>
                        {["Benjamín", "Alevín", "Infantil", "Junior", "Senior"].map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>

                    <select
                        value={filtro.sexo}
                        onChange={e => setFiltro(f => ({ ...f, sexo: e.target.value }))}
                    >
                        <option value="">Sexo</option>
                        <option value="M">M</option>
                        <option value="F">F</option>
                    </select>

                    <select
                        value={filtro.participa}
                        onChange={e => setFiltro(f => ({ ...f, participa: e.target.value }))}
                    >
                        <option value="">Participa</option>
                        <option value="true">Sí</option>
                        <option value="false">No</option>
                    </select>

                    <select
                        value={filtro.prueba}
                        onChange={e => setFiltro(f => ({ ...f, prueba: e.target.value }))}
                    >
                        <option value="">Prueba</option>
                        {PRUEBAS.map(p => (
                            <option key={p} value={p}>{p}</option>
                        ))}
                    </select>

                    <IonButton
                        color="medium"
                        onClick={() => {
                            setFiltro({ categoria: "", sexo: "", participa: "", prueba: "" });
                            localStorage.removeItem("infoExcelFiltros");
                        }}
                    >
                        Limpiar filtros
                    </IonButton>
                    <IonButton
                        color="success"
                        onClick={() => setOpenAddModal(true)}
                    >
                        ➕ Añadir nadadores
                    </IonButton>

                </div>
                <AddNadadoresModal
                    isOpen={openAddModal}
                    competicionId={Number(id)}
                    onClose={() => setOpenAddModal(false)}
                    onSaved={loadData}
                />


                {loading && <IonSpinner />}

                {!loading && (
                    <div className="excel-container">
                        {/* HEADER */}
                        <div
                            className="excel-header"
                            style={{
                                gridTemplateColumns:
                                    "200px 80px 130px 120px 150px 120px 1fr",
                            }}
                        >
                            {[
                                "Nombre",
                                "Sexo",
                                "Nacimiento",
                                "Categoría",
                                "Licencia",
                                "Participa",
                                "Pruebas",
                            ].map(h => (
                                <div key={h} className="excel-cell header-cell">{h}</div>
                            ))}
                        </div>

                        {/* ROWS */}
                        {nadadoresFiltrados.map(n => (
                            <div
                                key={n.id}
                                className="excel-row"
                                style={{
                                    gridTemplateColumns:
                                        "200px 80px 130px 120px 150px 120px 1fr",
                                }}
                            >
                                <div className="excel-cell">
                                    <input
                                        value={n.nombre}
                                        onChange={e => updateLocal(n.id, "nombre", e.target.value)}
                                        onBlur={() => persistNadador(n.nadadorId)}
                                    />
                                </div>

                                <div className="excel-cell">
                                    <select
                                        value={n.sexo}
                                        onChange={e => {
                                            updateLocal(n.id, "sexo", e.target.value);
                                            persistNadador(n.nadadorId);
                                        }}
                                    >
                                        <option value="M">M</option>
                                        <option value="F">F</option>
                                    </select>
                                </div>

                                <div className="excel-cell">
                                    <input
                                        type="date"
                                        value={new Date(Number(n.fechaNacimiento))
                                            .toISOString()
                                            .substring(0, 10)}
                                        onChange={e =>
                                            updateLocal(
                                                n.id,
                                                "fechaNacimiento",
                                                e.target.value // YYYY-MM-DD
                                            )
                                        }

                                        onBlur={() => persistNadador(n.nadadorId)}
                                    />
                                </div>

                                <div className="excel-cell excel-center">
                                    {getCategoria(n.fechaNacimiento, fechaCompeticion)}
                                </div>

                                <div className="excel-cell">
                                    <input
                                        value={n.tipoLicencia || ""}
                                        onChange={e =>
                                            updateLocal(n.id, "tipoLicencia", e.target.value)
                                        }
                                        onBlur={() => persistNadador(n.nadadorId)}
                                    />
                                </div>

                                <div className="excel-cell excel-center">
                                    <input
                                        type="checkbox"
                                        checked={n.participa}
                                        onChange={e => toggleParticipa(n.id, e.target.checked)}
                                    />
                                </div>

                                <div className="excel-cell">
                                    <div className="excel-pruebas">
                                        {n.pruebas.map((p, i) => (
                                            <div key={i} className="excel-prueba">
                                                <input
                                                    list="lista-pruebas"
                                                    value={p}
                                                    onChange={e =>
                                                        updatePrueba(n.id, i, e.target.value)
                                                    }
                                                />
                                                <button onClick={() => removePrueba(n.id, i)}>
                                                    ✕
                                                </button>
                                            </div>
                                        ))}
                                        <button className="excel-add" onClick={() => addPrueba(n.id)}>
                                            +
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <datalist id="lista-pruebas">
                    {PRUEBAS.map(p => (
                        <option key={p} value={p} />
                    ))}
                </datalist>

                <IonButton
                    expand="block"
                    color="success"
                    disabled={saving}
                    onClick={savePruebas}
                >
                    💾 Guardar pruebas
                </IonButton>
            </IonContent>
        </IonPage>
    );


};

export default InfoExcelPage;
