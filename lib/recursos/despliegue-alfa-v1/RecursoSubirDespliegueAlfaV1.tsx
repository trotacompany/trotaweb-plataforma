import { JSX } from "preact/jsx-runtime";
import { RecursoTrotaBase } from "../../RecursoTrota.tsx";
import { PaqueteTrota } from "../../PaqueteTrota.ts";
import MenuDespliegueTemporal from "../../../islands/recursos/menuDespliegueTemporal.tsx";
import {
  ParametrosDespliegueAlfa,
  ParametrosParser,
} from "../../types/ParametrosDespliegue.ts";

export class RecursoSubirDespliegueAlfaV1 extends RecursoTrotaBase {
  constructor() {
    super({
      nombre: "Publicar",
      nombreRecurso: "Despliegue Alfa",
      iconoMd: "deployed_code",
    });
  }

  private obtenerParametrosDespliegue(): ParametrosDespliegueAlfa {
    if (!this.carpetaPadre?.parametros) {
      return {
        puerto: 3000,
        tipo: "web",
        nombre_binario: "app",
        tecnologia: "nodejs",
      };
    }
    return ParametrosParser.parseDespliegueAlfa(this.carpetaPadre.parametros);
  }

  override renderizar(info_paquete: PaqueteTrota): JSX.Element {
    const parametros = this.obtenerParametrosDespliegue();
    return (
      <div class="p-3">
        <div class="">
          <div class="body-large">
            Subir archivo de despliegue
          </div>
          <div class="body-small">
            {JSON.stringify(parametros)}
          </div>
          <form class="body-medium mt-4 mb-4">
            <div class="textfield-outlined">
              <input
                type="text"
                aria-label="Puerto"
                placeholder=""
                value={`${parametros.puerto}`}
              />
              <label>Puerto</label>
            </div>
            <div class="supporting-text">
              Este puerto no afecta a otros paquetes, puedes repetirlo.
            </div>
          </form>
          <div class="text-right mt-8">
            <MenuDespliegueTemporal id_paquete={info_paquete.id}>
            </MenuDespliegueTemporal>
          </div>
        </div>
      </div>
    );
  }
}
