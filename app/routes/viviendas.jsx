import { redirect } from "@remix-run/router";
import { buildFriendlyUrl } from "../utils/filterUtils";

export const loader = async ({ request }) => {
  // Redirect old viviendas route to new empresa/filtro route
  const { supabase } = await import("../utils/supabase.server");
  const url = new URL(request.url);
  const searchParams = url.searchParams;
  
  // Build friendly URL from query parameters
  const filters = {};
  if (searchParams.get("provincia")) filters.provincia = searchParams.get("provincia");
  if (searchParams.get("perfil")) filters.perfil = searchParams.get("perfil");
  if (searchParams.get("categoria")) filters.categoria = searchParams.get("categoria");
  if (searchParams.get("tag")) filters.tag = searchParams.get("tag");
  
  const friendlyUrl = await buildFriendlyUrl(filters, supabase);
  
  // Preserve page parameter if present
  const page = searchParams.get("page");
  const finalUrl = page ? `${friendlyUrl}?page=${page}` : friendlyUrl;
  
  return redirect(finalUrl);
};

export default function ViviendasRoute() {
  // This component should never render as we always redirect
  return null;
}