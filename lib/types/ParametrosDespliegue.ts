// types/ParametrosRecursos.ts

export type ParametrosBD = Record<string, unknown>;

export interface ParametrosDespliegueAlfa {
  puerto: number;
  tipo: string;
  nombre_binario: string;
  tecnologia?: string;
}

export class ParametrosParser {
  static asegurarParametrosDespliegueAlfa(
    parametros?: Record<string, unknown>,
  ): Record<string, unknown> {
    const parametrosSeguros = {
      puerto: Number(parametros?.puerto) || 3000,
      tipo: typeof parametros?.tipo === "string" ? parametros.tipo : "web",
      nombre_binario: typeof parametros?.nombre_binario === "string"
        ? parametros.nombre_binario
        : "app",
      tecnologia: typeof parametros?.tecnologia === "string"
        ? parametros.tecnologia
        : "nodejs",
    };

    return { ...parametrosSeguros };
  }
  // Para cuando necesites el tipo interfaz (en los recursos)
  static parseDespliegueAlfa(parametros: Record<string, unknown>): ParametrosDespliegueAlfa {
    return this.asegurarParametrosDespliegueAlfa(parametros) as unknown as ParametrosDespliegueAlfa;
  }
}
