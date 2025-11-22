import { AppProps, State } from "../../lib/types.ts";
import { Handlers, PageProps } from "$fresh/server.ts";
import CabeceraPlataforma from "../../islands/CabeceraPlataforma.tsx";
import NavRailPrincipal from "../../islands/NavRailPrincipal.tsx";
import ListadoPaquetes from "../../islands/paquetes/ListadoPaquetes.tsx";
import { Head } from "$fresh/runtime.ts";

//Obtener información de la sesión
export const handler: Handlers<AppProps, State> = {
  GET(_req, ctx) {
    if (!ctx.state.datosPerfil?.id) {
      const headers = new Headers();
      headers.set("Location", "/auth/login");
      return new Response(null, { status: 302, headers });
    }

    return ctx.render({ datosPerfil: ctx.state.datosPerfil });
  },
};

export default function Paquetes(props: PageProps<AppProps>) {
  const { datosPerfil } = props.data;
  const currentUrl = props.url.pathname;

  return (
    <>
      {
        /*
        En esta página se muestra un list card de los paquetes del usuario, al seleccionar uno
        lo manda a detalles
      */
      }
      <Head>
        <title>Paquetes - TrotaWeb</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      {/* Navigation rail */}
      <NavRailPrincipal url={currentUrl} />

      <div class="page-content">
        {/* Header superior */}
        <CabeceraPlataforma
          titulo="Tus paquetes"
          subtitulo=""
          nombre_usuario={datosPerfil.nombre}
          foto_perfil={datosPerfil.url_foto_perfil}
        />

        <ListadoPaquetes id_usuario={datosPerfil.id} />
      </div>
    </>
  );
}
