import { Club } from "./Club.";

export interface Swimmer {
    id: number;
    firstname: string;
    lastname: string;
    gender: string;
    birthdate: string;
    club?: Club | null;
}