import { Handlers } from "$fresh/server.ts";
import { TROTA_ENVIROMENT } from "../../../../lib/env.ts";
import { getCookies } from "$std/http/cookie.ts";

export const handler: Handlers = {
  async POST(req) {
    const clientCookies = getCookies(req.headers);
    const accessToken = clientCookies["access_token"];
    const headersToSend: HeadersInit = {
      "Content-Type": "application/json",
    };
    if (accessToken) {
      headersToSend["Cookie"] = `access_token=${accessToken}`;
    }
    const body = await req.json();
    const { id_recurso } = body;
    const backendResponse = await fetch(
      `${TROTA_ENVIROMENT}/tenant/suscripcion/${id_recurso}`,
      {
        method: "GET",
        headers: headersToSend,
        credentials: "include",
      },
    );

    return new Response(backendResponse.body, {
      status: backendResponse.status,
      headers: {
        "Content-Type": "application/json",
      },
    });
  },
};
