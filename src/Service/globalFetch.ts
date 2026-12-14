
const originalFetch = window.fetch.bind(window);

let activeRequests = 0;

window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const method = (init?.method || "GET").toUpperCase();
    const isWrite = ["POST", "PUT", "PATCH", "DELETE"].includes(method);

    activeRequests++;
    window.dispatchEvent(
        new CustomEvent("app:loading", {
            detail: { active: activeRequests },
        })
    );

    try {
        const response = await originalFetch(input, init);

        if (!response.ok) {
            const message = await response.clone().text().catch(() => "");
            throw new Error(message || `Error HTTP ${response.status}`);
        }

        if (isWrite) {
            window.dispatchEvent(
                new CustomEvent("app:toast", {
                    detail: {
                        message: "Operación realizada correctamente",
                        color: "success",
                    },
                })
            );

            window.dispatchEvent(new Event("app:data-changed"));
        }

        return response;
    } catch (error) {
        window.dispatchEvent(
            new CustomEvent("app:toast", {
                detail: {
                    message:
                        error instanceof Error
                            ? error.message
                            : "Error de conexión",
                    color: "danger",
                },
            })
        );

        throw error;
    } finally {
        activeRequests--;

        window.dispatchEvent(
            new CustomEvent("app:loading", {
                detail: { active: activeRequests },
            })
        );
    }
};
