import { signal } from "@preact/signals";
import { RecursoTrotaBase } from "../../lib/RecursoTrota.tsx";

export const visualizadorRecurso = signal<RecursoTrotaBase | null>(null);