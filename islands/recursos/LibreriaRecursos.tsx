import { useEffect, useState } from "preact/hooks";
import MaterialIcon from "../MaterialIcon.tsx";
import { GRAPHQL_RESPONSE, safeFetch } from "../../lib/api.ts";
import { PaqueteTrota } from "../../lib/PaqueteTrota.ts";
import { RecursoTrotaBase } from "../../lib/RecursoTrota.tsx";

interface Props {
  paquete: PaqueteTrota;
}
//Helper para ver el estado del paquete

export default function LibreriaRecursos(
  { paquete }: Props,
) {
  const [recursos, setRecursos] = useState<RecursoTrotaBase[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarRecursos();
  }, []);
  const suscribirRecurso = async (id_recurso: string): Promise<void> => {
    //id_recurso es un UUID
    setLoading(true);
    try {
      const response = await safeFetch<{ recursos: RecursoTrotaBase[] }>(
        "/api/private/paquete/suscribirseRecurso",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body : JSON.stringify({
            id_recurso,
            id_paquete : paquete.id
          })
        },
      );
      if (response.success) {
        alert("te suscribiste a este recurso");
      }
    } catch (error) {
      console.error("Error cargando recursos:", error);
    } finally {
      setLoading(false);
    }
  };
  
  const cargarRecursos = async (): Promise<void> => {
    setLoading(true);
    try {
      const response = await safeFetch<{ recursos: RecursoTrotaBase[] }>(
        "/api/recursos/recursosDisponibles",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        },
        GRAPHQL_RESPONSE,
      );
      if (response.success) {
        const datos = response.data;
        if (datos.recursos.length > 0) {
          setRecursos(datos.recursos);
        }
      }
    } catch (error) {
      console.error("Error cargando recursos:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section class="flex flex-row gap-2 mt-4">
        <div class="comp-list">
          {recursos.map((recurso) => (
            <>
              <div class="item">
                <button
                  type="button"
                  class="w-full text-left"
                  onClick={() => {
                    suscribirRecurso(recurso.id);
                  }}
                >
                  <div class="leading">
                    <MaterialIcon name={recurso.iconoMd}></MaterialIcon>
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="body-medium">{recurso.nombre}</div>
                    <div class="supporting-text">
                      {recurso.costoBase > 0
                        ? (
                          <>
                            {recurso.costoBase.toLocaleString()} creditos / mes
                          </>
                        )
                        : (
                          <>
                            Gratuito
                          </>
                        )}
                    </div>
                  </div>
                  <div class="trailing">
                    <MaterialIcon name="arrow_right" />
                  </div>
                </button>
                <div class="divider-middle-inset"></div>
              </div>
            </>
          ))}
        </div>
      </section>
    </>
  );
}
