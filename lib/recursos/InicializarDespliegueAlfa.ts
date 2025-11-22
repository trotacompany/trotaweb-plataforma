import { safeFetch } from "../api.ts";
import { CarpetaFactory, CarpetaTrota } from "../CarpetaTrota.ts";
import { RecursoFactory, RecursoTrotaBase } from "../RecursoTrota.tsx";
import { ParametrosParser } from "../types/ParametrosDespliegue.ts";

export function InicializarDespliegueAlfa(
  recursoSuscrito: RecursoTrotaBase,
): (RecursoTrotaBase | CarpetaTrota)[] {
  const itemsFinales: (RecursoTrotaBase | CarpetaTrota)[] = [];
  const carpetaRecurso = CarpetaFactory.crearCarpetaRecursoDedicado(
    recursoSuscrito.nombreRecurso,
    [
      RecursoFactory.crearRecursoItem("subir-despliegue-alfa-v1"),
      RecursoFactory.crearRecursoItem(
        "reiniciar-despliegue-alfa-v1",
      ),
      RecursoFactory.crearRecursoItem("api-despliegue-alfa-v1"),
    ],
    async (carpeta) => {
      carpeta.cargandoContenido = true;
      const response = await safeFetch<{
        parametros: Record<string, unknown>;
        id: string;
        unidad_medida: string;
        costo_base: number;
        limite_asignado: string;
        estatus: string;
        fecha_modificacion: string;
        fecha_creacion: string;
        creado_por: string;
        modificado_por: string;
      }>(
        "/api/private/paquete/abrirRecurso",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id_recurso: recursoSuscrito.id }),
        },
      );
      if (response.success) {
        carpeta.parametros = ParametrosParser.asegurarParametrosDespliegueAlfa(
          response.data.parametros,
        );
      } else {
        carpeta.parametros = ParametrosParser
          .asegurarParametrosDespliegueAlfa(); 
      }
      carpeta.contenidoCargado = true;
      carpeta.cargandoContenido = false;
    },
  );
  const recursos = carpetaRecurso.obtenerRecursos();
  recursos.forEach((item) => {
    item.carpetaPadre = carpetaRecurso;
  });
  itemsFinales.push(carpetaRecurso);
  return itemsFinales;
}
