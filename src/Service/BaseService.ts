import { environment } from "../environments/environment";// src/Service/BaseService.ts
export default class BaseService<T> {
    constructor(protected apiUrl: string) { }

    async getAll(): Promise<T[]> {
        const res = await fetch(this.apiUrl);
        if (!res.ok) throw new Error("Error obteniendo lista");
        return res.json();
    }

    async getById(id: number): Promise<T> {
        const res = await fetch(`${this.apiUrl}/${id}`);
        if (!res.ok) throw new Error("Error obteniendo elemento");
        return res.json();
    }

    async create(data: T): Promise<T> {
        const res = await fetch(this.apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("Error creando");
        return res.json();
    }

    async update(id: number, data: T): Promise<T> {
        const res = await fetch(`${this.apiUrl}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("Error actualizando");
        return res.json();
    }

    async delete(id: number): Promise<void> {
        const res = await fetch(`${this.apiUrl}/${id}`, {
            method: "DELETE",
        });
        if (!res.ok) throw new Error("Error eliminando");
    }
}
