import { useEffect, useMemo, useState } from "react";
import {
    IonModal,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonSpinner,
    IonFooter,
    IonText,
} from "@ionic/react";

import nadadorExcelService from "../Service/NadadorExcelService";
import nadadorCompeticionExcelService from "../Service/NadadorCompeticionExcelService";
import swimmerService from "../Service/SwimmerService";

import "./AddNadadoresModal.css";

interface Nadador {
    id: number;
    nombre: string;
    sexo: string;
    fechaNacimiento: string;
}

interface Swimmer {
    id: number;
    firstname: string;
    lastname: string;
    birthdate: string;
    gender: string;
    club?: {
        name?: string;
    } | null;
}

interface Props {
    isOpen: boolean;
    competicionId: number;
    onClose: () => void;
    onSaved: () => void;
}

const normalizarNombre = (nombre: string) =>
    (nombre || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .sort()
        .join(" ");

const coincideNombre = (excel: Nadador, swimmer: Swimmer) => {
    const nombreExcel = normalizarNombre(excel.nombre);
    const nombreSwimmer = normalizarNombre(
        `${swimmer.firstname || ""} ${swimmer.lastname || ""}`
    );

    return nombreExcel !== "" && nombreExcel === nombreSwimmer;
};

const perteneceAlClub = (swimmer: Swimmer) => {
    const nombreClub = swimmer.club?.name?.trim();

    if (!nombreClub) return true;

    const clubNormalizado = normalizarNombre(nombreClub);

    return [
        normalizarNombre("C.N. Montilla"),
        normalizarNombre("CM.Montilla"),
    ].includes(clubNormalizado);
};

const calcularEdad = (fechaNacimiento: string) => {
    if (!fechaNacimiento) return null;

    const nac = new Date(`${fechaNacimiento}T00:00:00`);

    if (Number.isNaN(nac.getTime())) return null;

    const hoy = new Date();
    let edad = hoy.getFullYear() - nac.getFullYear();

    if (
        hoy.getMonth() < nac.getMonth() ||
        (hoy.getMonth() === nac.getMonth() &&
            hoy.getDate() < nac.getDate())
    ) {
        edad--;
    }

    return edad;
};

const getCategoria = (fechaNacimiento: string) => {
    const edad = calcularEdad(fechaNacimiento);

    if (edad === null) return "Sin categoría";
    if (edad <= 10) return "Benjamín";
    if (edad <= 12) return "Alevín";
    if (edad <= 14) return "Infantil";
    if (edad <= 16) return "Junior";

    return "Senior";
};

const AddNadadoresModal: React.FC<Props> = ({
    isOpen,
    competicionId,
    onClose,
    onSaved,
}) => {
    const [nadadores, setNadadores] = useState<Nadador[]>([]);
    const [seleccionados, setSeleccionados] = useState<number[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [filtroNombre, setFiltroNombre] = useState("");
    const [filtroSexo, setFiltroSexo] = useState("");
    const [filtroCategoria, setFiltroCategoria] = useState("");

    useEffect(() => {
        if (!isOpen) return;

        const load = async () => {
            setLoading(true);
            setError("");

            try {
                const [todosExcel, todosSwimmers, relaciones] =
                    await Promise.all([
                        nadadorExcelService.getAll(),
                        swimmerService.getSwimmers(),
                        nadadorCompeticionExcelService.getByCompeticion(
                            competicionId
                        ),
                    ]);

                const idsInscritos = relaciones.map(
                    (r: any) => Number(r.nadador?.id)
                );

                const disponibles = todosExcel.filter((nadador: Nadador) => {
                    if (idsInscritos.includes(Number(nadador.id))) {
                        return false;
                    }

                    const swimmer = todosSwimmers.find((s: Swimmer) =>
                        coincideNombre(nadador, s)
                    );

                    if (!swimmer) return false;

                    return perteneceAlClub(swimmer);
                });

                setNadadores(disponibles);
                setSeleccionados([]);
            } catch (e) {
                console.error("Error cargando nadadores:", e);
                setError("No se han podido cargar los nadadores.");
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [isOpen, competicionId]);

    const filtrados = useMemo(() => {
        const texto = normalizarNombre(filtroNombre);

        return nadadores.filter((n) => {
            const nombre = normalizarNombre(n.nombre);

            if (texto && !nombre.includes(texto)) {
                return false;
            }

            if (filtroSexo && n.sexo !== filtroSexo) {
                return false;
            }

            if (
                filtroCategoria &&
                getCategoria(n.fechaNacimiento) !== filtroCategoria
            ) {
                return false;
            }

            return true;
        });
    }, [nadadores, filtroNombre, filtroSexo, filtroCategoria]);

    const alternarSeleccion = (id: number) => {
        setSeleccionados((actuales) =>
            actuales.includes(id)
                ? actuales.filter((seleccionado) => seleccionado !== id)
                : [...actuales, id]
        );
    };

    const seleccionarTodos = () => {
        const idsVisibles = filtrados.map((n) => n.id);
        const todosSeleccionados = idsVisibles.every((id) =>
            seleccionados.includes(id)
        );

        if (todosSeleccionados) {
            setSeleccionados((actuales) =>
                actuales.filter((id) => !idsVisibles.includes(id))
            );
        } else {
            setSeleccionados((actuales) =>
                Array.from(new Set([...actuales, ...idsVisibles]))
            );
        }
    };

    const guardar = async () => {
        setLoading(true);
        setError("");

        try {
            for (const nadadorId of seleccionados) {
                await nadadorCompeticionExcelService.create({
                    nadador: { id: nadadorId },
                    competicion: { id: competicionId },
                    participa: true,
                });
            }

            onSaved();
            onClose();
        } catch (e) {
            console.error("Error añadiendo nadadores:", e);
            setError("Error al añadir los nadadores.");
        } finally {
            setLoading(false);
        }
    };

    const todosLosVisiblesSeleccionados =
        filtrados.length > 0 &&
        filtrados.every((n) => seleccionados.includes(n.id));

    return (
        <IonModal
            isOpen={isOpen}
            onDidDismiss={onClose}
            className="excel-modal"
        >
            <IonHeader>
                <IonToolbar className="excel-toolbar">
                    <IonTitle>
                        <span className="excel-title-icon">▦</span>
                        Añadir nadadores
                    </IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent className="excel-content">
                <div className="excel-sheet">
                    <div className="excel-sheet-heading">
                        <div>
                            <h2>Listado de nadadores</h2>
                            <p>Selecciona los nadadores que quieres inscribir</p>
                        </div>

                        <div className="excel-total">
                            <span>Disponibles</span>
                            <strong>{nadadores.length}</strong>
                        </div>
                    </div>

                    <div className="excel-filters">
                        <div className="excel-filter search-filter">
                            <label htmlFor="filtro-nombre">Buscar nadador</label>
                            <input
                                id="filtro-nombre"
                                type="text"
                                placeholder="Escribe un nombre..."
                                value={filtroNombre}
                                onChange={(e) =>
                                    setFiltroNombre(e.target.value)
                                }
                            />
                        </div>

                        <div className="excel-filter">
                            <label htmlFor="filtro-sexo">Sexo</label>
                            <select
                                id="filtro-sexo"
                                value={filtroSexo}
                                onChange={(e) =>
                                    setFiltroSexo(e.target.value)
                                }
                            >
                                <option value="">Todos</option>
                                <option value="M">Masculino</option>
                                <option value="F">Femenino</option>
                            </select>
                        </div>

                        <div className="excel-filter">
                            <label htmlFor="filtro-categoria">Categoría</label>
                            <select
                                id="filtro-categoria"
                                value={filtroCategoria}
                                onChange={(e) =>
                                    setFiltroCategoria(e.target.value)
                                }
                            >
                                <option value="">Todas</option>
                                {[
                                    "Benjamín",
                                    "Alevín",
                                    "Infantil",
                                    "Junior",
                                    "Senior",
                                    "Sin categoría",
                                ].map((categoria) => (
                                    <option key={categoria} value={categoria}>
                                        {categoria}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="excel-selection-info">
                        <span>
                            Mostrando <strong>{filtrados.length}</strong> de{" "}
                            <strong>{nadadores.length}</strong> nadadores
                        </span>
                        <span>
                            Seleccionados:{" "}
                            <strong>{seleccionados.length}</strong>
                        </span>
                    </div>

                    {loading && (
                        <div className="excel-loading">
                            <IonSpinner name="crescent" />
                            <span>Cargando datos...</span>
                        </div>
                    )}

                    {error && (
                        <IonText color="danger">
                            <p className="excel-error">{error}</p>
                        </IonText>
                    )}

                    {!loading && !error && (
                        <div className="excel-table-container">
                            <table className="excel-table">
                                <thead>
                                    <tr>
                                        <th className="excel-check-column">
                                            <input
                                                type="checkbox"
                                                checked={
                                                    todosLosVisiblesSeleccionados
                                                }
                                                onChange={seleccionarTodos}
                                                aria-label="Seleccionar todos"
                                            />
                                        </th>
                                        <th className="excel-number-column">#</th>
                                        <th>Nombre del nadador</th>
                                        <th>Sexo</th>
                                        <th>Categoría</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filtrados.map((n, index) => (
                                        <tr
                                            key={n.id}
                                            className={
                                                seleccionados.includes(n.id)
                                                    ? "excel-row-selected"
                                                    : ""
                                            }
                                            onClick={() =>
                                                alternarSeleccion(n.id)
                                            }
                                        >
                                            <td className="excel-check-column">
                                                <input
                                                    type="checkbox"
                                                    checked={seleccionados.includes(
                                                        n.id
                                                    )}
                                                    onChange={() =>
                                                        alternarSeleccion(n.id)
                                                    }
                                                    onClick={(e) =>
                                                        e.stopPropagation()
                                                    }
                                                    aria-label={`Seleccionar ${n.nombre}`}
                                                />
                                            </td>
                                            <td className="excel-number-column">
                                                {index + 1}
                                            </td>
                                            <td className="excel-name-cell">
                                                {n.nombre}
                                            </td>
                                            <td>
                                                <span
                                                    className={`excel-gender ${
                                                        n.sexo === "M"
                                                            ? "gender-m"
                                                            : "gender-f"
                                                    }`}
                                                >
                                                    {n.sexo === "M"
                                                        ? "Masculino"
                                                        : n.sexo === "F"
                                                          ? "Femenino"
                                                          : n.sexo}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="excel-category">
                                                    {getCategoria(
                                                        n.fechaNacimiento
                                                    )}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}

                                    {filtrados.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={5}
                                                className="excel-empty"
                                            >
                                                No hay nadadores disponibles
                                                con esos filtros.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </IonContent>

            <IonFooter className="excel-footer">
                <div className="excel-footer-content">
                    <div className="excel-footer-summary">
                        <strong>{seleccionados.length}</strong>
                        <span>nadadores seleccionados</span>
                    </div>

                    <div className="excel-footer-buttons">
                        <IonButton
                            fill="outline"
                            color="medium"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancelar
                        </IonButton>

                        <IonButton
                            color="success"
                            onClick={guardar}
                            disabled={!seleccionados.length || loading}
                        >
                            {loading ? (
                                <IonSpinner name="crescent" />
                            ) : (
                                `Añadir ${seleccionados.length} nadadores`
                            )}
                        </IonButton>
                    </div>
                </div>
            </IonFooter>
        </IonModal>
    );
};

export default AddNadadoresModal;