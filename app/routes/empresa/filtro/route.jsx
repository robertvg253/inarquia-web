import { json, redirect } from "@remix-run/router";
import { useLoaderData, useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import FilterBar from "../../../components/FilterBar";
import FilterModal from "../../../components/FilterModal";
import { parseFilterParams, buildFriendlyUrl, buildFriendlyUrlSync, getDynamicFilterOptions, getFilterCount } from "../../../utils/filterUtils";
import "../../../viviendas.css";

export const loader = async ({ request, params }) => {
  const { supabase } = await import("../../../utils/supabase.server");
  
  const url = new URL(request.url);
  const searchParams = url.searchParams;
  const page = Number(searchParams.get("page")) || 1;
  const limit = 16;
  const offset = (page - 1) * limit;
  const to = offset + limit - 1;

  // Parse filters from URL path
  const filters = await parseFilterParams(params, supabase);
  console.log("Parsed filters from URL:", filters);

  // Endpoint para el conteo de resultados del modal
  const forCount = searchParams.get('forCount');
  if (forCount) {
    const count = await getFilterCount(supabase, filters);
    return json({ count });
  }

  // Endpoints para selects anidados del modal (simplificados)
  const forOptions = searchParams.get("forOptions");
  if (forOptions === "perfiles" && filters.provincia) {
    const { data, error } = await supabase
      .from("viviendas_test")
      .select("titulo")
      .ilike("direccion", `%${filters.provincia}%`)
      .not("titulo", "is", null);
    
    if (error) {
      console.error("Error obteniendo perfiles:", error);
      return json({ perfiles: [] });
    }
    
    const perfiles = Array.from(new Set(
      (data || [])
        .map(row => row.titulo?.split(' ')[0])
        .filter(Boolean)
    )).slice(0, 10);
    
    return json({ perfiles });
  }

  if (forOptions === "categorias" && filters.provincia && filters.perfil) {
    const { data, error } = await supabase
      .from("viviendas_test")
      .select("titulo")
      .ilike("direccion", `%${filters.provincia}%`)
      .ilike("titulo", `%${filters.perfil}%`)
      .not("titulo", "is", null);
    
    if (error) {
      console.error("Error obteniendo categorías:", error);
      return json({ categorias: [] });
    }
    
    const categorias = Array.from(new Set(
      (data || [])
        .map(row => row.titulo?.split(' ')[1])
        .filter(Boolean)
    )).slice(0, 10);
    
    return json({ categorias });
  }

  // Get dynamic filter options based on current filters
  const filterOptions = await getDynamicFilterOptions(supabase, filters);
  const { provincias, perfiles, categorias, tags } = filterOptions;

  try {
    // Debug: Primero vamos a ver qué datos tenemos
    console.log("Fetching sample data to understand structure...");
    const { data: sampleData } = await supabase
      .from("viviendas_test")
      .select("id, titulo, descripcion, direccion")
      .limit(3);
    console.log("Sample data:", sampleData);
    
    // Consulta simple a viviendas_test con filtrado directo
    let query = supabase
      .from("viviendas_test")
      .select("id, titulo, descripcion, direccion, img_url", { count: "exact", head: false });
    
    // Debug: Log the filters being applied
    console.log("Applying filters:", filters);
    console.log("Filter entries:", Object.entries(filters));
    
    // Apply filters from URL path
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        console.log(`Applying filter: ${key} = ${value}`);
        switch (key) {
          case 'provincia':
            query = query.ilike("direccion", `%${value}%`);
            console.log(`Added provincia filter: direccion ILIKE '%${value}%'`);
            break;
          case 'perfil':
            query = query.ilike("titulo", `%${value}%`);
            console.log(`Added perfil filter: titulo ILIKE '%${value}%'`);
            break;
          case 'categoria':
            query = query.ilike("titulo", `%${value}%`);
            console.log(`Added categoria filter: titulo ILIKE '%${value}%'`);
            break;
          case 'tag':
            query = query.ilike("descripcion", `%${value}%`);
            console.log(`Added tag filter: descripcion ILIKE '%${value}%'`);
            break;
          default:
            console.log(`Unknown filter type: ${key}`);
        }
      } else {
        console.log(`Skipping empty filter: ${key} = ${value}`);
      }
    });
    
    // Debug: Let's also test a simple query to see if we get any results at all
    console.log("Testing simple query without filters...");
    const { data: allData } = await supabase
      .from("viviendas_test")
      .select("id, titulo, descripcion, direccion")
      .limit(5);
    console.log("All data sample:", allData);
    
    const { data: viviendas, error, count } = await query
      .order("titulo")
      .range(offset, to);

    if (error) {
      console.error("Error en consulta Supabase:", error);
      throw error;
    }
    
    // Debug: Log the results
    console.log(`Query returned ${viviendas?.length || 0} viviendas out of ${count || 0} total`);
    if (viviendas && viviendas.length > 0) {
      console.log("Sample results:", viviendas.slice(0, 2));
    }
    
    // If no results found, try a fallback query with more relaxed filtering
    if ((viviendas?.length || 0) === 0 && Object.keys(filters).length > 0) {
      console.log("No results found with strict filtering, trying fallback...");
      
      let fallbackQuery = supabase
        .from("viviendas_test")
        .select("id, titulo, descripcion, direccion, img_url", { count: "exact", head: false });
      
      // Apply more relaxed filters
      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          switch (key) {
            case 'provincia':
              fallbackQuery = fallbackQuery.ilike("direccion", `%${value}%`);
              break;
            case 'perfil':
              fallbackQuery = fallbackQuery.ilike("titulo", `%${value}%`);
              break;
            case 'categoria':
              fallbackQuery = fallbackQuery.ilike("titulo", `%${value}%`);
              break;
            case 'tag':
              fallbackQuery = fallbackQuery.ilike("descripcion", `%${value}%`);
              break;
          }
        }
      });
      
      const { data: fallbackViviendas, error: fallbackError, count: fallbackCount } = await fallbackQuery
        .order("titulo")
        .range(offset, to);
      
      if (!fallbackError && (fallbackViviendas?.length || 0) > 0) {
        console.log(`Fallback query returned ${fallbackViviendas.length} viviendas`);
        return json({
          viviendas: fallbackViviendas || [],
          totalViviendas: fallbackCount || 0,
          currentPage: page,
          limit,
          provincias,
          perfiles,
          categorias,
          tags,
          currentFilters: filters,
        });
      }
    }
    
    const totalViviendas = count || 0;
    const totalPages = Math.ceil(totalViviendas / limit);
    if (page > totalPages && totalViviendas > 0) {
      const newParams = new URLSearchParams(searchParams);
      newParams.set("page", "1");
      return redirect(`${await buildFriendlyUrl(filters, supabase)}?${newParams.toString()}`);
    }
    
    return json({
      viviendas: viviendas || [],
      totalViviendas,
      currentPage: page,
      limit,
      provincias,
      perfiles,
      categorias,
      tags,
      currentFilters: filters,
    });
  } catch (error) {
    console.error("Error en loader de viviendas:", error);
    return json({
      viviendas: [],
      error: error?.message || "Error desconocido",
      totalViviendas: 0,
      currentPage: 1,
      limit,
      provincias,
      perfiles,
      categorias,
      tags,
      currentFilters: filters,
    });
  }
};

export default function EmpresaFiltroRoute() {
  const loaderData = useLoaderData();
  const navigate = useNavigate();
  const isMainData = (data) => data && Array.isArray(data.viviendas);

  // Estados para la lista principal
  const viviendas = isMainData(loaderData) ? loaderData.viviendas : [];
  const error = isMainData(loaderData) ? loaderData.error : undefined;
  const totalViviendas = isMainData(loaderData) ? loaderData.totalViviendas : 0;
  const currentPage = isMainData(loaderData) ? loaderData.currentPage : 1;
  const limit = isMainData(loaderData) ? loaderData.limit : 16;
  const provincias = isMainData(loaderData) ? loaderData.provincias : [];
  const perfiles = isMainData(loaderData) ? loaderData.perfiles : [];
  const categorias = isMainData(loaderData) ? loaderData.categorias : [];
  const tags = isMainData(loaderData) ? loaderData.tags : [];
  const currentFilters = isMainData(loaderData) ? loaderData.currentFilters : {};

  const [modalFiltrosOpen, setModalFiltrosOpen] = useState(false);

  // Calcular el total de páginas
  const totalPages = Math.max(1, Math.ceil(totalViviendas / limit));

  // Función para construir la URL de paginación
  const getPageUrl = (page) => {
    const baseUrl = buildFriendlyUrlSync(currentFilters);
    return `${baseUrl}?page=${page}`;
  };

  // Función para actualizar filtros y navegar
  const updateFilters = (newFilters) => {
    const url = buildFriendlyUrlSync(newFilters);
    navigate(url);
  };

  // Función para limpiar filtros
  const clearFilters = () => {
    navigate('/empresa/filtro');
  };

  return (
    <div className="viviendas-page">
      {/* Header */}
      <header className="page-header">
        <div className="header-content">
          <div className="logo">
            <span className="logo-icon">[</span>
            <span className="logo-text">inarquia</span>
          </div>
          <div className="search-bar">
            <input type="text" placeholder="Buscar..." />
          </div>
          <nav className="main-nav">
            <a href="#" className="nav-link">Magazine</a>
            <a href="#" className="nav-link active">Empresas</a>
            <a href="#" className="nav-link">Productos</a>
            <a href="#" className="nav-link">Viviendas</a>
            <a href="#" className="nav-link">Presupuestos</a>
            <a href="#" className="nav-link">Edificios</a>
          </nav>
          <button className="cta-button">Pide Presupuesto</button>
          <div className="user-icon">👤</div>
        </div>
      </header>

      <main className="viviendas-main">
        {/* Columna principal (80%) */}
        <div className="main-content">
          {/* Títulos de sección */}
          <div className="section-titles">
            <h2 className="section-subtitle">Modelos de Casa</h2>
            <h1 className="section-title">Diseños de Casas Industrializadas</h1>
          </div>

          {/* Barra de filtros horizontal */}
          <div className="filter-bar-container">
            <div className="filter-pills">
              <span className="filter-pill active">Casas Prefabricadas</span>
              <span className="filter-pill">Casas Modulares</span>
              <span className="filter-pill">Passivhaus</span>
              <span className="filter-pill">Casas Ecológicas</span>
              <span className="filter-pill">Casas Container</span>
              <span className="filter-pill">Casa móvil</span>
              <span className="filter-pill">Mini casas</span>
            </div>
          </div>

          {/* Barra de búsqueda y filtros (solo mobile) */}
          <div className="block sm:hidden mb-4">
            <div className="flex items-center bg-gray-100 rounded-xl shadow px-3 py-2 gap-2">
              <span className="text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
                </svg>
              </span>
              <input
                type="search"
                placeholder="Buscar vivienda..."
                className="flex-1 bg-transparent outline-none text-sm text-brand-title placeholder:text-gray-400"
              />
              <button
                type="button"
                onClick={() => setModalFiltrosOpen(true)}
                className="inline-flex items-center rounded-xl bg-brand-primary text-white px-4 py-2 text-sm font-semibold shadow-md hover:bg-brand-highlight focus:outline-none focus:ring-2 focus:ring-brand-highlight focus:ring-offset-2 transition"
                title="Filtrar"
              >
                Filtrar
              </button>
            </div>
          </div>

          {/* Barra de filtros horizontal (solo desktop/tablet) */}
          <FilterBar 
            provincias={provincias}
            perfiles={perfiles}
            categorias={categorias} 
            tags={tags}
            currentFilters={currentFilters}
            onFiltersChange={updateFilters}
          />

          {/* Lista de Viviendas */}
          {viviendas.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">No se encontraron viviendas con los filtros seleccionados.</p>
              <button
                onClick={clearFilters}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-brand-primary hover:bg-brand-highlight focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-highlight"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div className="viviendas-grid">
              {viviendas.map((vivienda) => (
                <article key={vivienda.id} className="vivienda-card">
                  <div className="vivienda-image">
                    {vivienda.img_url ? (
                      <img
                        src={vivienda.img_url}
                        alt={vivienda.titulo || "Vivienda"}
                      />
                    ) : (
                      <div className="placeholder-image">
                        <span>Sin imagen</span>
                      </div>
                    )}
                  </div>
                  <div className="vivienda-content">
                    <h3 className="vivienda-title">{vivienda.titulo || "Vivienda"}</h3>
                    {vivienda.direccion && (
                      <p className="vivienda-address">{vivienda.direccion}</p>
                    )}
                    {vivienda.descripcion && (
                      <p className="vivienda-description">
                        {vivienda.descripcion.length > 100 
                          ? `${vivienda.descripcion.substring(0, 100)}...` 
                          : vivienda.descripcion
                        }
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Controles de Paginación */}
          {totalPages > 1 && (
            <div className="pagination-container">
              <button
                onClick={() => {
                  const newPage = Math.max(1, currentPage - 1);
                  window.location.href = getPageUrl(newPage);
                }}
                disabled={currentPage === 1}
                className="pagination-button"
              >
                Anterior
              </button>
              <span className="pagination-info">
                Página {currentPage} de {totalPages}
              </span>
              <button
                onClick={() => {
                  const newPage = currentPage + 1;
                  window.location.href = getPageUrl(newPage);
                }}
                disabled={currentPage === totalPages}
                className="pagination-button"
              >
                Siguiente
              </button>
            </div>
          )}
        </div>

        {/* Columna de publicidad (20%) */}
        <div className="advertising-column">
          <div className="ad-banner franquicia">
            <div className="ad-image">
              <div className="house-icon">🏠</div>
            </div>
            <div className="ad-content">
              <h3>ABRE TU FRANQUICIA CON NOSOTROS</h3>
              <div className="ad-footer">LA CASA DE HORMIGÓN</div>
            </div>
          </div>
          
          <div className="ad-banner inernova">
            <div className="ad-logo">Inernova</div>
            <div className="ad-illustration">
              <div className="energy-elements">
                <div className="car">🚗</div>
                <div className="solar">☀️</div>
                <div className="wind">💨</div>
              </div>
            </div>
          </div>
          
          <div className="ad-banner saint-gobain">
            <div className="ad-content">
              <h3>LIDER MUNDIAL EN CONSTRUCCIÓN LIGERA Y SOSTENIBLE</h3>
              <div className="ad-logo">SAINT-GOBAIN</div>
            </div>
            <div className="ad-image">
              <div className="building-icon">🏢</div>
            </div>
          </div>
          
          <div className="ad-banner curso-ia">
            <div className="ad-content">
              <h3>CURSO IA INTELIGENCIA</h3>
            </div>
            <div className="ad-image">
              <div className="robot-icon">🤖</div>
            </div>
          </div>
        </div>
      </main>

      {/* Modal de Filtros (Mobile) */}
      <FilterModal
        isOpen={modalFiltrosOpen}
        onClose={() => setModalFiltrosOpen(false)}
        provincias={provincias}
        perfiles={perfiles}
        categorias={categorias}
        tags={tags}
        currentFilters={currentFilters}
        onFiltersChange={updateFilters}
      />
    </div>
  );
}
