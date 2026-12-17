import { environment } from "../environments/environment";
class LenexService {
    baseUrl = `${environment.api}/api//lenex`;

    async previewFile(file) {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch(`${this.baseUrl}/preview`, {
            method: "POST",
            body: formData,
        });

        if (!response.ok) {
            throw new Error(await response.text());
        }

        return response.json();
    }

    async uploadFile(file, mode = "montilla", clubs = []) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("mode", mode);
        formData.append("clubs", JSON.stringify(clubs)); // 👈 ahora enviamos array

        const response = await fetch(`${this.baseUrl}/upload`, {
            method: "POST",
            body: formData,
            headers: { Accept: "text/plain" },
        });

        if (!response.ok) {
            throw new Error(await response.text());
        }

        return response.text();
    }
}

const lenexService = new LenexService();
export default lenexService;
