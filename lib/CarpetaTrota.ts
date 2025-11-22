import { safeFetch } from "./api.ts";
import { PaqueteTrota } from "./PaqueteTrota.ts";
import { InicializarDespliegueAlfa } from "./recursos/InicializarDespliegueAlfa.ts";
import { RecursoFactory, RecursoTrotaBase } from "./RecursoTrota.tsx";
import { ParametrosBD } from "./types/ParametrosDespliegue.ts";

export interface CarpetaTrota {
  id: string;
  nombre: string;
  tipo: "sistema" | "usuario";
  abierto: boolean;
  icono: string;
  iconoAbierto: string;
  esEliminable: boolean;
  esRenombrable: boolean;
  esMovible: boolean;
  esAnidable: boolean;

  items: (RecursoTrotaBase | CarpetaTrota)[];
  orden: number;
  padreId?: string;
  parametros: ParametrosBD;

  fechaCreacion: Date;
  fechaModificacion: Date;
  creadoPor: string;
  modificadoPor: string;

  contenidoCargado: boolean;
  cargandoContenido: boolean;

  agregarItem(item: RecursoTrotaBase | CarpetaTrota): void;
  eliminarItem(itemId: string): boolean;
  obtenerRecursos(): RecursoTrotaBase[];
  obtenerSubCarpetas(): CarpetaTrota[];
  abrirCarpeta(): Promise<void>;
  cerrarCarpeta(): Promise<void>;
  toggleCarpeta(): Promise<void>;
  serializar(): string;

  onItemAgregado?: (item: RecursoTrotaBase | CarpetaTrota) => void;
  onItemEliminado?: (itemId: string) => void;
  onEstructuraCambiada?: () => void;
  onCarpetaAbriendo?: (carpeta: CarpetaTrota) => Promise<void>;
  onCarpetaCerrando?: () => Promise<void>;
}
// deno-lint-ignore no-explicit-any
export function esCarpetaTrota(item: any): item is CarpetaTrota {
  return item &&
    "tipo" in item &&
    (item.tipo === "sistema" || item.tipo === "usuario") &&
    "items" in item &&
    Array.isArray(item.items);
}

// deno-lint-ignore no-explicit-any
export function esRecursoTrotaBase(item: any): item is RecursoTrotaBase {
  return item &&
    "renderizar" in item &&
    typeof item.renderizar === "function";
}

export class CarpetaTrotaImpl implements CarpetaTrota {
  id = "";
  nombre = "";
  tipo: "sistema" | "usuario" = "usuario";
  icono = "folder";
  abierto = false;
  iconoAbierto = "folder_open";
  esEliminable = true;
  esRenombrable = true;
  esMovible = true;
  esAnidable = true;
  items: (RecursoTrotaBase | CarpetaTrota)[] = [];
  orden = 0;
  fechaCreacion = new Date();
  fechaModificacion = new Date();
  creadoPor = "sistema";
  modificadoPor = "sistema";
  parametros = {};
  padreId?: string;
  cargandoContenido = false;
  contenidoCargado = false;

  obtenerRecursos(): RecursoTrotaBase[] {
    return this.items.filter(esRecursoTrotaBase);
  }
  obtenerSubCarpetas(): CarpetaTrota[] {
    return this.items.filter(esCarpetaTrota);
  }
  async abrirCarpeta(): Promise<void> {
    if (this.abierto) return;

    try {
      if (this.onCarpetaAbriendo) {
        await this.onCarpetaAbriendo(this);
      }

      this.abierto = true;
      this.actualizarFechaModificacion();
    } catch (error) {
      console.error("Error abriendo carpeta:", error);
      throw error;
    }
  }
  async cerrarCarpeta(): Promise<void> {
    if (!this.abierto) return;

    try {
      if (this.onCarpetaCerrando) {
        await this.onCarpetaCerrando();
      }

      this.abierto = false;
      this.actualizarFechaModificacion();
    } catch (error) {
      console.error("Error cerrando carpeta:", error);
      throw error;
    }
  }
  async toggleCarpeta(): Promise<void> {
    if (this.abierto) {
      await this.cerrarCarpeta();
    } else {
      await this.abrirCarpeta();
    }
  }
  serializar(): string {
    return JSON.stringify({
      id: this.id,
      nombre: this.nombre,
      tipo: this.tipo,
      icono: this.icono,
      iconoAbierto: this.iconoAbierto,
      esEliminable: this.esEliminable,
      esRenombrable: this.esRenombrable,
      esMovible: this.esMovible,
      esAnidable: this.esAnidable,
      items: this.items.map((item) =>
        "serializar" in item ? item.serializar() : item
      ),
      orden: this.orden,
      padreId: this.padreId,
      fechaCreacion: this.fechaCreacion.toISOString(),
      fechaModificacion: this.fechaModificacion.toISOString(),
      creadoPor: this.creadoPor,
      modificadoPor: this.modificadoPor,
    });
  }

  agregarItem(item: RecursoTrotaBase | CarpetaTrota): void {
    if (this.items.some((existingItem) => existingItem.id === item.id)) {
      console.warn(`Item con ID ${item.id} ya existe en la carpeta`);
      return;
    }
    this.items.push(item);
    this.actualizarFechaModificacion();
    this.onItemAgregado?.(item);
    this.onEstructuraCambiada?.();
  }
  eliminarItem(itemId: string): boolean {
    const index = this.items.findIndex((item) => item.id === itemId);
    if (index > -1) {
      this.items.splice(index, 1);
      this.actualizarFechaModificacion();
      this.onItemEliminado?.(itemId);
      this.onEstructuraCambiada?.();
      return true;
    }
    return false;
  }

  private actualizarFechaModificacion(): void {
    this.fechaModificacion = new Date();
  }
  constructor(initialData?: Partial<CarpetaTrota>) {
    Object.assign(this, initialData);
  }

  onItemAgregado?: (item: RecursoTrotaBase | CarpetaTrota) => void;
  onItemEliminado?: (itemId: string) => void;
  onEstructuraCambiada?: () => void;
  onCarpetaAbriendo?: (carpeta: CarpetaTrota) => Promise<void>;
  onCarpetaCerrando?: () => Promise<void>;
}

// Factory para crear carpetas
export class CarpetaFactory {
  private static getConfigSistema(
    paquete: PaqueteTrota,
  ): Record<string, Partial<CarpetaTrota>> {
    return {
      "Accesos": {
        icono: "language",
        iconoAbierto: "captive_portal",
      },
      "Finanzas": {
        items: [
          this.crearCarpetaUsuario("Creditos"),
          this.crearCarpetaUsuario("Historial"),
        ],
        icono: "folder_managed",
      },
      "Recursos": {
        items: this.crearRecursosDesdeSuscripciones(paquete),
        icono: "folder_managed",
      },
    };
  }

  // Aquí se crean los recursos de la carpeta Recursos, estas son carpetas que dentro tienen los items
  // Por ejemplo, despliegue, tiene multiples items que se dedican a una funcionalidad especifica dentro
  // del mismo contexto
  private static crearRecursosDesdeSuscripciones(
    paquete: PaqueteTrota,
  ): (RecursoTrotaBase | CarpetaTrota)[] {
    let itemsFinales: (RecursoTrotaBase | CarpetaTrota)[] = [];

    paquete.recursos?.forEach((recursoSuscrito) => {
      try {
        switch (recursoSuscrito.idReferenciaTrota) {
          case "despliegue-alfa-v1":
            itemsFinales = itemsFinales.concat(InicializarDespliegueAlfa(recursoSuscrito));
            break;
          case "marketing-test-v1":
            itemsFinales.push(
              CarpetaFactory.crearCarpetaRecursoDedicado(
                recursoSuscrito.nombreRecurso,
                [],
                async () => {
                },
              ),
            );
            break;
          default:
            //Recurso desconocido
            // itemsFinales.push(
            //   CarpetaFactory.crearCarpetaUsuario("Recurso desconocido", []),
            // );
            break;
        }
      } catch (error) {
        console.warn(
          `Error creando recurso ${recursoSuscrito.idReferenciaTrota}:`,
          error,
        );
      }
    });
    return itemsFinales;
  }
  static crearCarpetaSistema(
    nombre: string,
    paquete: PaqueteTrota,
  ): CarpetaTrota {
    const config = this.getConfigSistema(paquete)[nombre] || {};
    return new CarpetaTrotaImpl({
      id: `carpeta-${nombre.toLowerCase()}-sistema`,
      nombre,
      tipo: "sistema" as const,
      esEliminable: false,
      esRenombrable: false,
      esMovible: false,
      creadoPor: "sistema",
      ...config,
    });
  }
  static crearCarpetaUsuario(
    nombre: string,
    items: (RecursoTrotaBase | CarpetaTrota)[] = [],
  ): CarpetaTrota {
    return new CarpetaTrotaImpl({
      id: `user-${crypto.randomUUID()}`,
      nombre,
      tipo: "usuario",
      icono: "folder",
      esEliminable: true,
      esRenombrable: true,
      creadoPor: "usuario",
      items,
    });
  }
  static crearCarpetaRecursoDedicado(
    nombre: string,
    items: (RecursoTrotaBase | CarpetaTrota)[] = [],
    onCarpetaAbriendo: (carpeta: CarpetaTrota) => Promise<void>,
  ): CarpetaTrota {
    return new CarpetaTrotaImpl({
      id: `recurso-${crypto.randomUUID()}`,
      nombre,
      tipo: "sistema",
      icono: "folder_code",
      esEliminable: true,
      esRenombrable: true,
      creadoPor: "usuario",
      items,
      onCarpetaAbriendo: (carpeta) => onCarpetaAbriendo(carpeta),
    });
  }
}
