import { useEffect, useRef, useState } from "preact/hooks";
import MaterialIcon from "../MaterialIcon.tsx";
import { GRAPHQL_RESPONSE, safeFetch } from "../../lib/api.ts";
import { ButtonFilled } from "../../components/ButtonFilled.tsx";
import { ButtonText } from "../../components/ButtonText.tsx";
import { PaqueteTrota } from "../../lib/PaqueteTrota.ts";
import { JSX } from "preact/jsx-runtime";
import { ButtonTonal } from "../../components/ButtonTonal.tsx";

interface Props {
  id_usuario: string;
}
type DatosNuevoPaquete = { nombre: string };

//Helper para ver el estado del paquete
function getEstatusPaquete(paquete: PaqueteTrota): string {
  const estatusIcons = {
    instalando: "deployed_code_history",
    detenido: "deployed_code_alert",
    ok: "deployed_code",
  };

  return estatusIcons[paquete.estatus] || "deployed_code_alert";
}

export default function ListadoPaquetes(
  { id_usuario }: Props,
) {
  const dialogNuevoPaqueteRef = useRef<HTMLDialogElement>(null);
  const [formData, setFormData] = useState<DatosNuevoPaquete>({ nombre: "" });
  const [paquetes, setPaquetes] = useState<PaqueteTrota[]>([]);
  const [paqueteSeleccionado, setPaqueteSeleccionado] = useState<
    PaqueteTrota | null
  >(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    cargarPaquetes();
  }, []);

  const cargarPaquetes = async (): Promise<void> => {
    setLoading(true);
    try {
      const response = await safeFetch<{ paquetes: PaqueteTrota[] }>(
        "/api/private/cuenta/listadoPaquetes",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id_usuario }),
        },
        GRAPHQL_RESPONSE,
      );
      if (response.success) {
        const datos = response.data;
        if (datos.paquetes.length > 0) {
          setPaquetes(datos.paquetes);
        }
      }
    } catch (error) {
      console.error("Error cargando paquetes:", error);
    } finally {
      setLoading(false);
    }
  };

  const abrirDialogNuevoPaquete = (): void => {
    dialogNuevoPaqueteRef.current?.showModal();
  };
  const cerrarDialog = (): void => {
    dialogNuevoPaqueteRef.current?.close();
    setFormData({ nombre: "" });
  };

  const handleSubmit = async (e: Event): Promise<void> => {
    e.preventDefault();
    await crearPaquete();
  };

  const actualizarFormulario = (
    key: keyof DatosNuevoPaquete,
    value: string,
  ): void => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const crearPaquete = async (): Promise<void> => {
    if (!formData.nombre.trim() || formData.nombre.length < 3) return;

    setCreating(true);
    try {
      const response = await safeFetch<{ paquetes: PaqueteTrota[] }>(
        "/api/private/paquete/ingresarPaquete",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ nombre: formData.nombre.trim() }),
        },
      );

      if (response.success) {
        cerrarDialog();
        await cargarPaquetes(); // Recargar la lista de paquetes
      }
    } catch (error) {
      console.error("Error creando paquete:", error);
    } finally {
      setCreating(false);
    }
  };
  const seleccionarPaquete = (paquete: PaqueteTrota): void => {
    setPaqueteSeleccionado(paquete);
    location.href = `/paquete/${paquete.id}`;
  };

  ///Dialog para crear paquete, luego se renderiza en el return
  const renderDialogNuevoPaquete = (): JSX.Element => (
    <dialog class="comp-dialog" ref={dialogNuevoPaqueteRef}>
      <div>
        <div class="icon">
          <MaterialIcon name="add" />
        </div>
        <div class="headline">Nuevo paquete</div>
        <div class="supporting-text">
          Crear paquetes no tiene costo, pero para usarlos debes recargar
          créditos.
        </div>
        <form onSubmit={handleSubmit}>
          <div class="body mb-2 mt-2">
            <div class="textfield-outlined">
              <input
                type="text"
                required
                minLength={3}
                placeholder="Nombre del paquete"
                value={formData.nombre}
                onInput={(e) =>
                  actualizarFormulario("nombre", e.currentTarget.value)}
                disabled={creating}
              />
              <label>Nombre del paquete</label>
            </div>
            <div class="supporting-text">
              Puedes usar el formato de nombre que quieras.
            </div>
          </div>
          <div class="actions">
            <ButtonText
              type="button"
              onClick={cerrarDialog}
              disabled={creating}
            >
              Cancelar
            </ButtonText>
            <ButtonText type="submit" disabled={creating}>
              {creating ? "Creando..." : "Crear"}
            </ButtonText>
          </div>
        </form>
      </div>
    </dialog>
  );

  /// Listado de paquetes
  const renderListaPaquetes = (): JSX.Element => (
    <div class="flex gap-cards">
      {paquetes.map((paquete) => (
        <>
          <div class=" flex-1">
            <button
              onClick={() => seleccionarPaquete(paquete)}
              key={paquete.id}
              type="button"
              class={`comp-card ${
                paqueteSeleccionado?.id === paquete.id ? "selected" : ""
              }`}
            >
              <div
                class="image"
                style={`background-image: url('${
                  paquete.urlLogo || "/trotaweb_ilustracion.png"
                }'); min-height:10rem; background-position:top;`}
              >
              </div>
              <div class="flex-1 min-w-0 card-padding">
                <MaterialIcon name={getEstatusPaquete(paquete)} />
                <div class="body-medium">{paquete.nombre}</div>
                <div class="supporting-text">{paquete.descripcion}</div>
              </div>
            </button>
          </div>
        </>
      ))}
    </div>
  );

  return (
    <>
      {/* Dialog crear paquete */}
      {renderDialogNuevoPaquete()}

      <main class="flex flex-row gap-2 mt-4">
        {/* Listado y crear paquete */}
        <div class="flex-1">
          {loading
            ? (
              <div class="text-center content-center p-8 h-100">
                <MaterialIcon name="conveyor_belt" size={48} />
                <p class="body-medium">Cargando paquetes...</p>
              </div>
            )
            : paquetes.length === 0
            ? (
              //En caso de no tener paquetes.
              <div class="text-center p-8 h-100 content-center">
                <MaterialIcon name="package_2" size={48} />
                <p class="body-medium">No tienes paquetes aún</p>
                <br />
                <ButtonFilled onClick={abrirDialogNuevoPaquete} icon="add">
                  Crear paquete
                </ButtonFilled>
              </div>
            )
            : (
              <>
                <div class="text-center mb-4 mt-4">
                  <ButtonFilled
                    class="primary"
                    onClick={abrirDialogNuevoPaquete}
                    icon="add"
                  >
                    Nuevo paquete
                  </ButtonFilled>
                </div>
                {renderListaPaquetes()}
              </>
            )}
        </div>
      </main>
    </>
  );
}
