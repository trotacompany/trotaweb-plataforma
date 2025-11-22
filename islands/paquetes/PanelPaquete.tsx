import { useEffect, useRef, useState } from "preact/hooks";
import { CarpetaFactory, CarpetaTrota } from "../../lib/CarpetaTrota.ts";
import { PaqueteTrota } from "../../lib/PaqueteTrota.ts";
import ComponenteCarpetaTrota from "../ComponenteCarpetaTrota.tsx";
import { registrarRecursos } from "../../lib/RegistroRecursos.ts";
registrarRecursos();
import AppBar from "../../components/AppBar.tsx";
import { IconButtonStandard } from "../../components/IconButtonStandard.tsx";
import LibreriaRecursos from "../recursos/LibreriaRecursos.tsx";
import { ButtonText } from "../../components/ButtonText.tsx";
import MaterialIcon from "../MaterialIcon.tsx";
import { visualizadorRecurso } from "./setup.tsx";
import MaterialIconFilled from "../MaterialIconFilled.tsx";

interface Props {
  paquete: PaqueteTrota;
}

export default function ListadoPaquetes(
  { paquete }: Props,
) {
  const dialogLibreriaRecursosRef = useRef<HTMLDialogElement>(null);
  const [recursoSeleccionado, setRecursoSeleccionado] = useState<
    PaqueteTrota[]
  >([]);
  const [carpetas, setCarpetas] = useState<CarpetaTrota[]>(() =>
    inicializarCarpetasPorDefecto()
  );

  useEffect(() => {
    setCarpetas(inicializarCarpetasPorDefecto());
  }, [paquete]);

  const abrirDialogLibreriaRecursos = (): void => {
    dialogLibreriaRecursosRef.current?.showModal();
  };
  const cerrarDialog = (): void => {
    dialogLibreriaRecursosRef.current?.close();
  };

  function inicializarCarpetasPorDefecto(): CarpetaTrota[] {
    return [
      CarpetaFactory.crearCarpetaSistema("Accesos", paquete),
      CarpetaFactory.crearCarpetaSistema("Finanzas", paquete),
      CarpetaFactory.crearCarpetaSistema("Recursos", paquete),
    ];
  }

  //Estilo especial para el folder tree de paquetes
  const carpetasStyles = {};

  return (
    <>
      {/* Encabezado */}
      <header>
        <AppBar
          leading={
            <a
              href="/paquetes"
              tabIndex={-1}
              aria-label="Volver al listado de paquetes"
            >
              <IconButtonStandard aria-label="Botón volver atrás">
                <MaterialIcon name="arrow_back" />
              </IconButtonStandard>
            </a>
          }
          titulo={paquete.nombre}
        />
      </header>

      {/*  */}
      <div class="flex" style="height:100%; overflow:auto">
        <div class="flex-1" style="max-width:360px;min-width:360px;">
          <div class="pl-4 pr-4 flex flex-col gap-3">
            {/* Barra de herramientas */}
            <div class="comp-toolbar docked">
              <IconButtonStandard
                onClick={abrirDialogLibreriaRecursos}
                icon="code_blocks"
              />
            </div>

            {/* Lista de carpetas */}
            <div class="" style={carpetasStyles}>
              {carpetas.map((carpeta) => (
                <ComponenteCarpetaTrota
                  key={carpeta.id}
                  paquete={paquete}
                  carpeta={carpeta}
                  nivel={0}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Renderizar recurso */}
        <div class="flex-1">
          {visualizadorRecurso.value != null
            ? (
              <div class="panel">
                <MaterialIcon size={19} name="package_2"/> {paquete.nombre} / <MaterialIcon size={19} name="folder"/> {visualizadorRecurso.value.nombreRecurso} / <MaterialIconFilled size={19} name={visualizadorRecurso.value.iconoMd}/> {visualizadorRecurso.value.nombre} 
                <div class="divider mt-2 mb-2"></div>
                {visualizadorRecurso.value.renderizar(paquete)}
              </div>
            )
            : (
              <>
                Debe seleccionar un recurso
              </>
            )}
        </div>
      </div>

      {/*TODO: Dialogo de recursos Remplazar más adelante con una vista*/}
      <dialog
        class="comp-dialog"
        style="--comp-dialog-container-color : var(--sys-color-surface);"
        ref={dialogLibreriaRecursosRef}
      >
        <div>
          <div class="icon">
            <MaterialIcon name="code" />
          </div>
          <div class="headline">Recursos</div>
          <div class="supporting-text">
            Aquí puede suscribir un recurso al paquete <b>{paquete.nombre}</b>.
          </div>
          <div class="body mb-2 mt-2">
            <LibreriaRecursos paquete={paquete}></LibreriaRecursos>
          </div>
          <div class="actions">
            <ButtonText
              type="button"
              onClick={cerrarDialog}
            >
              Cerrar
            </ButtonText>
          </div>
        </div>
      </dialog>
    </>
  );
}
