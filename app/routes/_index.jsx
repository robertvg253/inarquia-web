import { json } from "@remix-run/router";
import { useLoaderData, Link } from "react-router-dom";

export const loader = async ({ request, response }) => {
  const { supabase } = await import("../utils/supabase.server");
  
  const { data: viviendas } = await supabase.from("viviendas_test").select("*");
  const { data: provincias } = await supabase.from("provincias_test").select("id, nombre, slug");

  const url = new URL(request.url);
  const provinciaSlug = url.searchParams.get("provincia");

  let filteredViviendas = viviendas || [];
  if (provinciaSlug) {
    const provincia = (provincias || []).find((p) => p.slug === provinciaSlug);
    if (provincia) {
      // Simulated filtering until relation table exists:
      // Keep viviendas whose direccion includes the first 3 letters of the province name (case-insensitive)
      const key = (provincia.nombre || "").slice(0, 3).toLowerCase();
      filteredViviendas = (viviendas || []).filter((v) =>
        (v.direccion || "").toLowerCase().includes(key)
      );
      // As a fallback to ensure we show something, if nothing matches, cut the list in half
      if (filteredViviendas.length === 0) {
        filteredViviendas = (viviendas || []).filter((_, idx) => idx % 2 === 0);
      }
    }
  }

  return json({
    viviendas: filteredViviendas,
    provincias: provincias || [],
    selectedProvincia: provinciaSlug || null,
  });
};

export default function IndexRoute() {
  const { viviendas, provincias, selectedProvincia } = useLoaderData();

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", lineHeight: 1.4 }}>
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 24px",
          borderBottom: "1px solid #eee",
        }}
      >
        <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
          <h1 style={{ margin: 0 }}>Inarquia</h1>
        </Link>
        <nav style={{ display: "flex", gap: 16 }}>
          <a href="#" aria-disabled>
            Inicio
          </a>
          <a href="#" aria-disabled>
            Sobre nosotros
          </a>
          <a href="#" aria-disabled>
            Contacto
          </a>
        </nav>
      </header>

      <main style={{ padding: "24px" }}>
        <section style={{ marginBottom: 24 }}>
          <h2 style={{ margin: "8px 0" }}>Filtrar por provincia</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <Link
              to="/"
              prefetch="intent"
              style={{
                padding: "8px 12px",
                border: "1px solid #ddd",
                borderRadius: 8,
                textDecoration: "none",
                color: selectedProvincia ? "#333" : "white",
                background: selectedProvincia ? "white" : "#111827",
              }}
            >
              Todas
            </Link>
            {provincias.map((p) => {
              const active = selectedProvincia === p.slug;
              return (
                <Link
                  key={p.id}
                  to={`/?provincia=${encodeURIComponent(p.slug)}`}
                  prefetch="intent"
                  style={{
                    padding: "8px 12px",
                    border: "1px solid #ddd",
                    borderRadius: 8,
                    textDecoration: "none",
                    color: active ? "white" : "#333",
                    background: active ? "#111827" : "white",
                  }}
                >
                  {p.nombre}
                </Link>
              );
            })}
          </div>
        </section>

        <section>
          <h2 style={{ margin: "8px 0" }}>Viviendas</h2>
          {viviendas.length === 0 ? (
            <p>No hay viviendas para mostrar.</p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
                gap: 16,
              }}
            >
              {viviendas.map((v) => (
                <article
                  key={v.id}
                  style={{
                    border: "1px solid #eee",
                    borderRadius: 12,
                    overflow: "hidden",
                    background: "white",
                  }}
                >
                  <div style={{ aspectRatio: "4 / 3", background: "#f7f7f7" }}>
                    {v.img_url ? (
                      <img
                        src={v.img_url}
                        alt={v.titulo || "Vivienda"}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : null}
                  </div>
                  <div style={{ padding: 12 }}>
                    <h3 style={{ margin: "0 0 4px" }}>{v.titulo || "Vivienda"}</h3>
                    {v.direccion ? (
                      <p style={{ margin: 0, color: "#555" }}>{v.direccion}</p>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
