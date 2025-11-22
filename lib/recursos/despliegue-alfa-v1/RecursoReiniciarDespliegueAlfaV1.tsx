import { JSX } from "preact/jsx-runtime";
import { RecursoTrotaBase } from "../../RecursoTrota.tsx";
import { safeFetch } from "../../api.ts";
import { PaqueteTrota } from "../../PaqueteTrota.ts";
import MaterialIcon from "../../../islands/MaterialIcon.tsx";
import { ButtonFilled } from "../../../components/ButtonFilled.tsx";

export class RecursoReiniciarDespliegueAlfaV1 extends RecursoTrotaBase {
  constructor() {
    super({
      //id: crypto.randomUUID(),
      nombre: "Estado del despliegue",
      nombreRecurso : "Despliegue Alfa",
      iconoMd: "deployed_code",
    });
  }

  override renderizar(info_paquete: PaqueteTrota): JSX.Element {
    return (
      <div class="p-3 panel">
        <div class="flex gap-3">
          <div class="content-center">
            <MaterialIcon size={48} name="upload"></MaterialIcon>
          </div>
          <div class="flex-1">
            <div class="body-large">
              Reiniciar tu app - {info_paquete.nombre}
            </div>
            <div class="body-small">
              Haz esto cada vez que quieras aplicar un nuevo despliegue
              {JSON.stringify(this.carpetaPadre?.parametros)}
            </div>
            <div class="text-right">
              <ButtonFilled
                onClick={() => this.ejecutarDespliegue(info_paquete.id)}
              >
                <MaterialIcon name="update" /> Re-desplegar
              </ButtonFilled>
            </div>
          </div>
        </div>
      </div>
    );
  }

  private async ejecutarDespliegue(id: string) {
    const response = await safeFetch("/api/recursos/despliegue/action", {
      method: "POST",
      body: JSON.stringify({
        id_paquete: id,
      }),
      credentials: "include",
    });
    if (response.success) {
      alert("El paquete se esta desplegando!");
    } else {
      alert("Hubo un problema para desplegar el paquete");
    }
  }
}
