import { PageProps } from "$fresh/src/server/types.ts";
import { Handlers } from "$fresh/server.ts";
import { Head } from "$fresh/runtime.ts";
import { AppProps, State } from "../../../lib/types.ts";
import NavRailPrincipal from "../../../islands/NavRailPrincipal.tsx";
import CabeceraPlataformaSimple from "../../../islands/CabeceraPlataformaSimple.tsx";
import VisualizadorPaquete from "../../../islands/paquetes/VisualizadorPaquete.tsx";

export interface ServicioDespliegueProps extends AppProps {
  id_paquete: string;
}

//Obtener información de la sesión
export const handler: Handlers<ServicioDespliegueProps, State> = {
  GET(_req, ctx) {
    if (!ctx.state.datosPerfil?.id) {
      const headers = new Headers();
      headers.set("Location", "/auth/login");
      return new Response(null, { status: 302, headers });
    }

    return ctx.render({
      datosPerfil: ctx.state.datosPerfil,
      id_paquete: ctx.params.paquete,
    });
  },
};

export default function Paquete(
  props: PageProps<ServicioDespliegueProps>,
) {
  const { datosPerfil, id_paquete } = props.data;
  const currentUrl = props.url.pathname;

  return (
    <>
      <Head>
        <meta name="robots" content="noindex, nofollow" />
        <title>Paquete - TrotaWeb</title>
      </Head>

      {/* Navigation rail */}
      <NavRailPrincipal url={currentUrl} />

      <div class="page-content">
        {/* Header superior */}
        <CabeceraPlataformaSimple
          titulo={``}
          subtitulo={``}
          nombre_usuario={datosPerfil.nombre}
          foto_perfil={datosPerfil.url_foto_perfil}
        />
        {/* Muestra un tree view de los recursos del paquete */}
        <VisualizadorPaquete id_paquete={id_paquete} />
      </div>
    </>
  );
}
