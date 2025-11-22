import { useEffect, useState } from "preact/hooks";
import { PaqueteTrota } from "../../lib/PaqueteTrota.ts";
import { GRAPHQL_RESPONSE, safeFetch } from "../../lib/api.ts";
import { visualizadorRecurso } from "./setup.tsx";
import PanelPaquete from "./PanelPaquete.tsx";

interface Props {
  id_paquete: string;
}

export default function VisualizadorPaquete(
  { id_paquete }: Props,
) {
  const [paquetes, setPaquetes] = useState<PaqueteTrota[]>([]);
  const [nombrePaquete, setNombrePaquetes] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarPaquetes();
  }, []);

  useEffect(() => {
    if (paquetes.length > 0) {
      setNombrePaquetes(paquetes[0].nombre);
    }
  }, [paquetes]);

  const cargarPaquetes = async (): Promise<void> => {
    setLoading(true);
    try {
      const response = await safeFetch<{ paquete: PaqueteTrota[] }>(
        "/api/private/paquete/detallePaquete",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id_paquete }),
        },
        GRAPHQL_RESPONSE,
      );
      if (response.success) {
        const datos = response.data;
        if (datos.paquete.length >= 0) {
          setPaquetes(datos.paquete);
        }
      }
    } catch (error) {
      console.error("Error cargando paquetes:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div class="flex-1 overflow-auto">
        {paquetes.map((paquete) => (
          <>
            <PanelPaquete paquete={paquete}></PanelPaquete>
          </>
        ))}
      </div>
    </>
  );
}
