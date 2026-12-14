
type ToastColor = "success" | "danger" | "warning" | "primary";

const emit = (name: string, detail?: any) => {
    window.dispatchEvent(new CustomEvent(name, { detail }));
};

let activeRequests = 0;

const getMethod = (init?: RequestInit) =>
    (init?.method || "GET").toUpperCase();

export async function apiFetch(
    input: RequestInfo | URL,
    init?: RequestInit
): Promise<Response> {
    const method = getMethod(init);
    const isWrite = ["POST", "PUT", "PATCH", "DELETE"].includes(method);

    activeRequests++;
    emit("app:loading", { active: activeRequests });

    try {
        const response = await fetch(input, init);

        if (!response.ok) {
            const detail = await response.clone().text().catch(() => "");
            throw new Error(
                detail || `Error en la petición (${response.status})`
            );
        }

        if (isWrite) {
            emit("app:toast", {
                message: "Operación realizada correctamente",
                color: "success",
            });

            emit("app:data-changed");
        }

        return response;
    } catch (error) {
        emit("app:toast", {
            message:
                error instanceof Error
                    ? error.message
                    : "Ha ocurrido un error inesperado",
            color: "danger",
        });

        throw error;
    } finally {
        activeRequests = Math.max(0, activeRequests - 1);
        emit("app:loading", { active: activeRequests });
    }
}
