  import { json, redirect, type LoaderFunctionArgs } from "@remix-run/node";
  import { useLoaderData, useNavigate, useSearchParams, useFetcher } from "@remix-run/react";
  import { useState, useMemo, Fragment, useEffect } from "react";
  import { supabase } from "~/utils/supabase.server";
  import { getSession } from "~/utils/session.server";
  import { Range } from 'react-range';
  import React from "react";

  // Estilos CSS para el modal de filtrado jerárquico estilo Amazon
// Estilos CSS para el modal de filtrado estilo Amazon

// Estilos CSS para el modal de filtrado estilo Amazon
const modalFiltrosStyles = `
  /* Backdrop del modal */
  .modal-filtro-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 50;
    display: none;
  }
  
  .modal-filtro-backdrop.is-open {
    display: block;
  }
  
  #modal-filtro {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: white;
    border-radius: 20px 20px 0 0;
    box-shadow: 0 -10px 25px rgba(0, 0, 0, 0.15);
    z-index: 51;
    height: 95vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    transform: translateY(100%);
    transition: transform 0.3s ease-in-out;
  }
  
  #modal-filtro.is-open {
    transform: translateY(0);
  }
  
  .modal-header {
    position: sticky;
    top: 0;
    background: white;
    padding: 20px 24px;
    border-bottom: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    align-items: center;
    z-index: 10;
    flex-shrink: 0;
  }
  
  .modal-title {
    font-size: 20px;
    font-weight: 700;
    color: #1f2937;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  
  .filtro-contador {
    background: #3b82f6;
    color: white;
    padding: 4px 8px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 600;
  }
  
  .modal-close-button {
    background: none;
    border: none;
    padding: 8px;
    border-radius: 8px;
    cursor: pointer;
    color: #6b7280;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .modal-close-button:hover {
    background-color: #f3f4f6;
    color: #374151;
  }
  
  .modal-body {
    flex: 1;
    display: flex;
    overflow: hidden;
    flex-direction: row;
  }
  
  .modal-menu {
    width: 35%;
    background-color: #f9fafb;
    border-right: 1px solid #e5e7eb;
    overflow-y: auto;
    flex-shrink: 0;
    padding: 0;
  }
  
  .modal-content {
    flex: 1;
    padding: 24px;
    overflow-y: auto;
    background: white;
  }
  
  .menu-item {
    padding: 16px 20px;
    border: none;
    background: none;
    width: 100%;
    text-align: left;
    cursor: pointer;
    transition: all 0.2s;
    border-bottom: 1px solid #f3f4f6;
    font-size: 14px;
    font-weight: 500;
    color: #374151;
    display: flex;
    align-items: center;
    position: relative;
    justify-content: space-between;
  }
  
  .menu-item:hover {
    background-color: #f3f4f6;
  }
  
  .menu-item.active {
    background-color: white;
    color: #1e40af;
    font-weight: 600;
  }
  
  .menu-item.active::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 4px;
    background-color: #3b82f6;
  }
  
  .content-title {
    font-size: 18px;
    font-weight: 600;
    color: #1f2937;
    margin-bottom: 20px;
  }
  
  .opciones-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  
  .opcion-pill {
    display: inline-flex;
    align-items: center;
    padding: 8px 12px;
    border: 1px solid #d1d5db;
    border-radius: 20px;
    background: white;
    cursor: pointer;
    transition: all 0.2s;
    font-size: 10px;
    color: #374151;
    min-height: 35px;
  }
  
  .opcion-pill:hover {
    border-color: #3b82f6;
    background-color: #f0f9ff;
  }
  
  .opcion-pill.selected {
    border-color: #3b82f6;
    background-color: #3b82f6;
    color: white;
  }
  
  .modal-footer {
    position: sticky;
    bottom: 0;
    background: white;
    padding: 20px 24px;
    border-top: 1px solid #e5e7eb;
    display: flex;
    gap: 12px;
    z-index: 10;
    flex-shrink: 0;
  }
  
  .btn-quitar-filtros {

    flex: 1;
    padding: 14px 24px;
    background-color: white;
    color: #3b82f6;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    font-size: small;
  }
  
  .btn-quitar-filtros:hover {
    background-color: #f9fafb;
    border-color: #9ca3af;
  }
  
  .btn-mostrar-resultados {
    flex: 2;
    padding: 14px 24px;
    background-color: #3b82f6;
    color: white;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    font-size: small;
  }
  
  .btn-mostrar-resultados:hover {
    background-color: #2563eb;
  }
  
  @media (max-width: 768px) {
    .modal-body {
      flex-direction: row;
    }
    
    .modal-menu {
      width: 35%;
      border-right: 1px solid #e5e7eb;
      border-bottom: none;
    }
    
    .modal-content {
      flex: 1;
      padding: 10px;
    }
    .modal-footer {
      flex-direction: column;
    }
  }
`;


  // Tipos para los datos de autos
  export type AutoType = {
    uuid: string;
    marca: string | null;
    modelo: string | null;
    anio: number | null;
    km: number | null;
    precio: number | null;
    transmision: string | null;
    url_img: string | null;
    version?: string;
    combustible?: string;
  };

  type LoaderData = {
    autos: AutoType[];
    error?: string;
    totalAutos: number;
    currentPage: number;
    limit: number;
    marcas: string[];
    combustibles: string[];
    transmisiones: string[];
  };

  export async function loader({ request }: LoaderFunctionArgs) {
    const url = new URL(request.url);
    const searchParams = url.searchParams;
    const session = await getSession(request);
    const concesionario_id = session.get("concesionario_id");
    const page = Number(searchParams.get("page")) || 1;
    const limit = 16;
    const offset = (page - 1) * limit;
    const to = offset + limit - 1;

    // NUEVO: Endpoint para el conteo de resultados del modal
    const forCount = searchParams.get('forCount');
    if (forCount) {
      let countQuery = supabase.from("vehiculos").select("*", { count: "exact", head: true });
      if (concesionario_id) countQuery = countQuery.eq('concesionario_id', concesionario_id);
      if (searchParams.get("marca")) countQuery = countQuery.eq('marca', searchParams.get("marca"));
      if (searchParams.get("modelo")) countQuery = countQuery.eq('modelo', searchParams.get("modelo"));
      if (searchParams.get("anio")) countQuery = countQuery.eq('anio', Number(searchParams.get("anio")));
      if (searchParams.get("combustible")) countQuery = countQuery.eq('combustible', searchParams.get("combustible"));
      if (searchParams.get("transmision")) countQuery = countQuery.eq('transmision', searchParams.get("transmision"));
      if (searchParams.get("search")) countQuery = countQuery.or(`marca.ilike.%${searchParams.get("search")}%,modelo.ilike.%${searchParams.get("search")}%,version.ilike.%${searchParams.get("search")}%`);

      const { count, error } = await countQuery;
      if (error) return json({ count: 0 });
      return json({ count: count || 0 });
    }

    // --- ENDPOINTS PARA SELECTS ANIDADOS DEL MODAL ---
    const forOptions = searchParams.get("forOptions");
    if (forOptions === "modelos" && searchParams.get("marca")) {
      const { data, error } = await supabase
        .from("vehiculos")
        .select("modelo")
        .eq("marca", searchParams.get("marca"))
        .not("modelo", "is", null)
        .not("modelo", "eq", "")
        .order("modelo");
      if (error) return json({ modelos: [] });
      const modelos = Array.from(new Set((data || []).map((row: any) => row.modelo).filter(Boolean)));
      return json({ modelos });
    }
    if (forOptions === "anios" && searchParams.get("marca") && searchParams.get("modelo")) {
      const { data, error } = await supabase
        .from("vehiculos")
        .select("anio")
        .eq("marca", searchParams.get("marca"))
        .eq("modelo", searchParams.get("modelo"))
        .not("anio", "is", null)
        .order("anio", { ascending: false });
      if (error) return json({ anios: [] });
      const anios = Array.from(new Set((data || []).map((row: any) => String(row.anio)).filter(Boolean)));
      return json({ anios });
    }

    // NUEVO: Endpoint para la lógica de Año -> Marcas
    if (forOptions === "marcasPorAnio" && searchParams.get("anio")) {
      const { data, error } = await supabase
        .from("vehiculos")
        .select("marca")
        .eq("anio", Number(searchParams.get("anio")))
        .not("marca", "is", null)
        .not("marca", "eq", "")
        .order("marca");
      if (error) return json({ marcas: [] });
      const marcas = Array.from(new Set((data || []).map((row: any) => row.marca).filter(Boolean)));
      return json({ marcas });
    }

    // --- OPCIONES PARA FILTROS (MARCAS, COMBUSTIBLES, TRANSMISIONES) ---
    const { data: marcasData } = await supabase
      .from("vehiculos")
      .select("marca")
      .not("marca", "is", null)
      .not("marca", "eq", "")
      .order("marca");
    const marcas = Array.from(new Set((marcasData || []).map((row: any) => row.marca).filter(Boolean)));

    const { data: combustiblesData } = await supabase
      .from("vehiculos")
      .select("combustible")
      .not("combustible", "is", null)
      .not("combustible", "eq", "")
      .order("combustible");
    const combustibles = Array.from(new Set((combustiblesData || []).map((row: any) => row.combustible).filter(Boolean)));

    const { data: transmisionesData } = await supabase
      .from("vehiculos")
      .select("transmision")
      .not("transmision", "is", null)
      .not("transmision", "eq", "")
      .order("transmision");
    const transmisiones = Array.from(new Set((transmisionesData || []).map((row: any) => row.transmision).filter(Boolean)));

    try {
      // Consulta paginada a la tabla vehiculos con todos los campos necesarios
      let query = supabase
        .from("vehiculos")
        .select("uuid, marca, modelo, anio, km, precio, transmision, url_img, version, combustible", { count: "exact", head: false });
      if (concesionario_id) query = query.eq('concesionario_id', concesionario_id);
      if (searchParams.get("marca")) query = query.eq('marca', searchParams.get("marca"));
      if (searchParams.get("modelo")) query = query.eq('modelo', searchParams.get("modelo"));
      if (searchParams.get("anio")) query = query.eq('anio', Number(searchParams.get("anio")));
      if (searchParams.get("precioMin")) query = query.gte('precio', Number(searchParams.get("precioMin")));
      if (searchParams.get("precioMax")) query = query.lte('precio', Number(searchParams.get("precioMax")));
      if (searchParams.get("kmMin")) query = query.gte('km', Number(searchParams.get("kmMin")));
      if (searchParams.get("kmMax")) query = query.lte('km', Number(searchParams.get("kmMax")));
      if (searchParams.get("combustible")) query = query.eq('combustible', searchParams.get("combustible"));
      if (searchParams.get("search")) query = query.or(`marca.ilike.%${searchParams.get("search")}%,modelo.ilike.%${searchParams.get("search")}%,version.ilike.%${searchParams.get("search")}%`);
      const { data: autos, error, count } = await query
        .order("anio", { ascending: false })
        .range(offset, to);

      if (error) throw error;
      const totalAutos = count || 0;
      const totalPages = Math.ceil(totalAutos / limit);
      if (page > totalPages && totalAutos > 0) {
        const newParams = new URLSearchParams(searchParams);
        newParams.set("page", "1");
        return redirect(`/autos?${newParams.toString()}`);
      }
      return json<LoaderData>({
        autos: autos || [],
        totalAutos,
        currentPage: page,
        limit,
        marcas,
        combustibles,
        transmisiones,
      });
    } catch (error: any) {
      return json<LoaderData>({
        autos: [],
        error: error?.message || "Error desconocido",
        totalAutos: 0,
        currentPage: 1,
        limit,
        marcas,
        combustibles,
        transmisiones,
      });
    }
  }


  const ModalFiltrosJerarquico = ({
    isOpen,
    onClose,
    marcas,
    combustibles,
    transmisiones,
  }: {
    isOpen: boolean;
    onClose: () => void;
    marcas: string[];
    combustibles: string[];
    transmisiones: string[];
  }) => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [categoriaActiva, setCategoriaActiva] = useState<'marca' | 'anio' | 'combustible' | 'transmision' | null>('marca');
  
    const [tempFilters, setTempFilters] = useState(() => {
      const params = new URLSearchParams(searchParams);
      return {
        marca: params.get('marca') || '',
        modelo: params.get('modelo') || '',
        anio: params.get('anio') || '',
        combustible: params.get('combustible') || '',
        transmision: params.get('transmision') || '',
      };
    });
  
    useEffect(() => {
      if (isOpen) {
        const params = new URLSearchParams(searchParams);
        setTempFilters({
          marca: params.get('marca') || '',
          modelo: params.get('modelo') || '',
          anio: params.get('anio') || '',
          combustible: params.get('combustible') || '',
          transmision: params.get('transmision') || '',
        });
        if (params.get('marca')) {
          setCategoriaActiva('marca');
        } else if (params.get('anio')) {
          setCategoriaActiva('anio');
        } else if (params.get('combustible')) {
          setCategoriaActiva('combustible');
        } else if (params.get('transmision')) {
          setCategoriaActiva('transmision');
        } else {
          setCategoriaActiva('marca');
        }
      }
    }, [isOpen, searchParams]);
  
    const countFetcher = useFetcher<any>();
    useEffect(() => {
      const url = new URLSearchParams(tempFilters as any);
      url.set('forCount', 'true');
      countFetcher.load(`?${url.toString()}`);
    }, [tempFilters]);
  
    const modelosFetcher = useFetcher<any>();
    useEffect(() => {
      if (tempFilters.marca) {
        modelosFetcher.load(`?forOptions=modelos&marca=${encodeURIComponent(tempFilters.marca)}`);
      } else {
        modelosFetcher.data = { modelos: [] };
      }
    }, [tempFilters.marca]);
  
    const modelosDisponibles = modelosFetcher.data?.modelos || [];
    const aniosGenerados = Array.from({ length: 25 }, (_, i) => (2024 - i).toString());
  
    const handleFiltroClick = (tipo: keyof typeof tempFilters, valor: string) => {
      setTempFilters(prev => {
        const nuevoValor = prev[tipo] === valor ? '' : valor;
        const newState = { ...prev, [tipo]: nuevoValor };
        
        if (tipo === 'marca' && nuevoValor === '') {
          newState.modelo = '';
        }
        return newState;
      });
    };
  
    const limpiarFiltros = () => {
      setTempFilters({
        marca: '',
        modelo: '',
        anio: '',
        combustible: '',
        transmision: '',
      });
    };
  
    const aplicarFiltros = () => {
      const params = new URLSearchParams();
      if (tempFilters.marca) params.set("marca", tempFilters.marca);
      if (tempFilters.modelo) params.set("modelo", tempFilters.modelo);
      if (tempFilters.anio) params.set("anio", tempFilters.anio);
      if (tempFilters.combustible) params.set("combustible", tempFilters.combustible);
      if (tempFilters.transmision) params.set("transmision", tempFilters.transmision);
      
      setSearchParams(params, { replace: true });
      onClose();
    };
  
    const totalFiltrosActivos = Object.values(tempFilters).filter(Boolean).length;
    const resultadosEstimados = countFetcher.data?.count ?? 0;
    
    if (!isOpen) return null;
  
    const renderContent = () => {
      switch (categoriaActiva) {
        case 'marca':
          return (
            <>
              <h2 className="content-title">Marcas</h2>
              {!tempFilters.marca && (
                <div className="opciones-grid">
                  {marcas.map((marca: string) => (
                    <button
                      key={marca}
                      className={`opcion-pill ${tempFilters.marca === marca ? 'selected' : ''}`}
                      onClick={() => handleFiltroClick('marca', marca)}
                    >
                      {marca}
                    </button>
                  ))}
                </div>
              )}
              {tempFilters.marca && (
                <>
                  <div className="filtros-seleccionados-header">
                    <h3 className="filtros-seleccionados-label">{tempFilters.marca}</h3>
                    <button className="filtros-seleccionados-remove" onClick={() => handleFiltroClick('marca', '')}>Cambiar</button>
                  </div>
                  <h3 className="content-title">Modelos de {tempFilters.marca}</h3>
                  <div className="opciones-grid">
                    {modelosDisponibles.map((modelo: string) => (
                      <button
                        key={modelo}
                        className={`opcion-pill ${tempFilters.modelo === modelo ? 'selected' : ''}`}
                        onClick={() => handleFiltroClick('modelo', modelo)}
                      >
                        {modelo}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </>
          );
        case 'anio':
          return (
            <>
              <h2 className="content-title">Años</h2>
              <div className="opciones-grid">
                {aniosGenerados.map((anio) => (
                  <button
                    key={anio}
                    className={`opcion-pill ${tempFilters.anio === anio ? 'selected' : ''}`}
                    onClick={() => handleFiltroClick('anio', anio)}
                  >
                    {anio}
                  </button>
                ))}
              </div>
            </>
          );
        case 'combustible':
          return (
            <>
              <h2 className="content-title">Combustible</h2>
              <div className="opciones-grid">
                {combustibles.map((combustible: string) => (
                  <button
                    key={combustible}
                    className={`opcion-pill ${tempFilters.combustible === combustible ? 'selected' : ''}`}
                    onClick={() => handleFiltroClick('combustible', combustible)}
                  >
                    {combustible}
                  </button>
                ))}
              </div>
            </>
          );
        case 'transmision':
          return (
            <>
              <h2 className="content-title">Transmisión</h2>
              <div className="opciones-grid">
                {transmisiones.map((transmision: string) => (
                  <button
                    key={transmision}
                    className={`opcion-pill ${tempFilters.transmision === transmision ? 'selected' : ''}`}
                    onClick={() => handleFiltroClick('transmision', transmision)}
                  >
                    {transmision}
                  </button>
                ))}
              </div>
            </>
          );
        default:
          return (
            <h2 className="content-title">Selecciona un filtro</h2>
          );
      }
    };
    
    return (
      <>
        <style>{modalFiltrosStyles}</style>
        
        <div className={`modal-filtro-backdrop ${isOpen ? 'is-open' : ''}`} onClick={onClose}>
          <div id="modal-filtro" className={isOpen ? 'is-open' : ''} onClick={e => e.stopPropagation()}>
            
            <div className="modal-header">
              <div className="modal-title">
                Filtros
                <span className="filtro-contador">({totalFiltrosActivos})</span>
              </div>
              <button className="modal-close-button" onClick={onClose}>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
  
            <div className="modal-body">
              
              <div className="modal-menu">
                <button
                  className={`menu-item ${categoriaActiva === 'marca' ? 'active' : ''}`}
                  onClick={() => setCategoriaActiva('marca')}
                >
                  <span>Marcas</span>
                  {tempFilters.marca && <span style={{ marginLeft: 'auto', marginRight: '8px', fontSize: '12px', fontWeight: 'normal', color: '#6b7280' }}>1</span>}
                </button>
                <button
                  className={`menu-item ${categoriaActiva === 'anio' ? 'active' : ''}`}
                  onClick={() => setCategoriaActiva('anio')}
                >
                  <span>Año</span>
                  {tempFilters.anio && <span style={{ marginLeft: 'auto', marginRight: '8px', fontSize: '12px', fontWeight: 'normal', color: '#6b7280' }}>1</span>}
                </button>
                <button
                  className={`menu-item ${categoriaActiva === 'combustible' ? 'active' : ''}`}
                  onClick={() => setCategoriaActiva('combustible')}
                >
                  <span>Combustible</span>
                  {tempFilters.combustible && <span style={{ marginLeft: 'auto', marginRight: '8px', fontSize: '12px', fontWeight: 'normal', color: '#6b7280' }}>1</span>}
                </button>
                <button
                  className={`menu-item ${categoriaActiva === 'transmision' ? 'active' : ''}`}
                  onClick={() => setCategoriaActiva('transmision')}
                >
                  <span>Transmisión</span>
                  {tempFilters.transmision && <span style={{ marginLeft: 'auto', marginRight: '8px', fontSize: '12px', fontWeight: 'normal', color: '#6b7280' }}>1</span>}
                </button>
              </div>
  
              <div className="modal-content">
                {renderContent()}
              </div>
            </div>
  
            <div className="modal-footer">
              <button className="btn-quitar-filtros" onClick={limpiarFiltros}>
                Quitar filtros
              </button>
              <button className="btn-mostrar-resultados" onClick={aplicarFiltros}>
                Mostrar {resultadosEstimados} resultados
              </button>
            </div>
          </div>
        </div>
      </>
    );
  };

  

  export default function AutosPage() {
    const loaderData = useLoaderData<any>();
    // Type guard para saber si loaderData es LoaderData
    const isMainData = (data: any): data is LoaderData => data && Array.isArray(data.autos);

    // Estados para la lista principal (solo si loaderData es LoaderData)
    const autos = isMainData(loaderData) ? loaderData.autos : [];
    const error = isMainData(loaderData) ? loaderData.error : undefined;
    const totalAutos = isMainData(loaderData) ? loaderData.totalAutos : 0;
    const currentPage = isMainData(loaderData) ? loaderData.currentPage : 1;
    const limit = isMainData(loaderData) ? loaderData.limit : 16;
    const marcas = isMainData(loaderData) ? loaderData.marcas : [];
    const combustibles = isMainData(loaderData) ? loaderData.combustibles : [];
    const transmisiones = isMainData(loaderData) ? loaderData.transmisiones : [];

    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const [modalOrdenOpen, setModalOrdenOpen] = useState(false);
    const [modalFiltrosOpen, setModalFiltrosOpen] = useState(false);
    const [modalFiltrosJerarquicoOpen, setModalFiltrosJerarquicoOpen] = useState(false);

    // --- ESTADOS Y FETCHERS PARA LA BARRA DE FILTROS (DESKTOP/TABLET) ---
    const [marcaBarra, setMarcaBarra] = useState<string>(searchParams.get('marca') || "");
    const [modeloBarra, setModeloBarra] = useState<string>(searchParams.get('modelo') || "");
    const [anioBarra, setAnioBarra] = useState<string>(searchParams.get('anio') || "");
    const [combustibleBarra, setCombustibleBarra] = useState<string>(searchParams.get('combustible') || "");
    const [transmisionBarra, setTransmisionBarra] = useState<string>(searchParams.get('transmision') || "");
    const [searchBarra, setSearchBarra] = useState<string>(searchParams.get('search') || "");
    const modelosBarraFetcher = useFetcher<any>();
    const aniosBarraFetcher = useFetcher<any>();
    const modelosBarra = modelosBarraFetcher.data?.modelos || [];
    const aniosBarra = aniosBarraFetcher.data?.anios || [];

    // Efectos para cargar modelos/anios dinámicamente (desktop/tablet)
    useEffect(() => {
      if (marcaBarra) {
        modelosBarraFetcher.load(`?forOptions=modelos&marca=${encodeURIComponent(marcaBarra)}`);
        setModeloBarra("");
        setAnioBarra("");
      }
    }, [marcaBarra]);
    useEffect(() => {
      if (marcaBarra && modeloBarra) {
        aniosBarraFetcher.load(`?forOptions=anios&marca=${encodeURIComponent(marcaBarra)}&modelo=${encodeURIComponent(modeloBarra)}`);
        setAnioBarra("");
      }
    }, [marcaBarra, modeloBarra]);

    // Sincronizar filtros con searchParams (desktop/tablet)
    useEffect(() => {
      const params = new URLSearchParams(searchParams);
      if (marcaBarra) params.set("marca", marcaBarra); else params.delete("marca");
      if (modeloBarra) params.set("modelo", modeloBarra); else params.delete("modelo");
      if (anioBarra) params.set("anio", anioBarra); else params.delete("anio");
      if (combustibleBarra) params.set("combustible", combustibleBarra); else params.delete("combustible");
      if (transmisionBarra) params.set("transmision", transmisionBarra); else params.delete("transmision");
      if (searchBarra) params.set("search", searchBarra); else params.delete("search");
      setSearchParams(params, { replace: true });
    }, [marcaBarra, modeloBarra, anioBarra, combustibleBarra, transmisionBarra, searchBarra]);

    // Disparar actualización SEO dinámica en cada cambio de filtros (query string)
    useEffect(() => {
      const fn = (window as any)?.actualizarContenidoSEODinamico;
      if (typeof fn === 'function') {
        fn();
      }
    }, [searchParams.toString()]);

    // --- ESTADOS Y FETCHERS PARA EL MODAL DE FILTROS (MOBILE) ---
    // Estados locales del modal
    const [modalMarca, setModalMarca] = useState<string>(searchParams.get('marca') || "");
    const [modalModelo, setModalModelo] = useState<string>(searchParams.get('modelo') || "");
    const [modalAnio, setModalAnio] = useState<string>(searchParams.get('anio') || "");
    const [modalCombustible, setModalCombustible] = useState<string>(searchParams.get('combustible') || "");
    const [modalTransmision, setModalTransmision] = useState<string>(searchParams.get('transmision') || "");
    const [modalSearch, setModalSearch] = useState<string>(searchParams.get('search') || "");
    const [modalPrecioRango, setModalPrecioRango] = useState<string | null>(null);
    const [modalMinPrice, setModalMinPrice] = useState<string>("");
    const [modalMaxPrice, setModalMaxPrice] = useState<string>("");
    const [modalPriceRange, setModalPriceRange] = useState<[number, number]>([0, 1000000000]);

    // Fetchers para selects anidados
    const modalModelosFetcher = useFetcher<any>();
    const modalAniosFetcher = useFetcher<any>();
    const modelos = modalModelosFetcher.data?.modelos || [];
    const anios = modalAniosFetcher.data?.anios || [];

    // Efectos para cargar modelos/anios dinámicamente
    useEffect(() => {
      if (modalMarca) {
        modalModelosFetcher.load(`?forOptions=modelos&marca=${encodeURIComponent(modalMarca)}`);
        setModalModelo("");
        setModalAnio("");
      }
    }, [modalMarca]);
    useEffect(() => {
      if (modalMarca && modalModelo) {
        modalAniosFetcher.load(`?forOptions=anios&marca=${encodeURIComponent(modalMarca)}&modelo=${encodeURIComponent(modalModelo)}`);
        setModalAnio("");
      }
    }, [modalMarca, modalModelo]);

    // SEO: Contenido dinámico basado en filtros (H1, meta description, body)
    useEffect(() => {
      function getSearchParams() {
        const params = new URLSearchParams(window.location.search);
        return {
          marca: (params.get('marca') || '').trim(),
          modelo: (params.get('modelo') || '').trim(),
          anio: (params.get('anio') || '').trim(),
          combustible: (params.get('combustible') || '').trim(),
          transmision: (params.get('transmision') || '').trim(),
        };
      }

      function ensureMetaDescription() {
        let metaDesc = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
        if (!metaDesc) {
          metaDesc = document.createElement('meta');
          metaDesc.setAttribute('name', 'description');
          document.head.appendChild(metaDesc);
        }
        return metaDesc;
      }

      function setSEOContent({ h1Text, descriptionText, bodyText }: { h1Text: string; descriptionText: string; bodyText: string; }) {
        const h1 = document.getElementById('seo-h1');
        const bodyEl = document.getElementById('seo-body');
        const metaDesc = ensureMetaDescription();

        if (h1) h1.textContent = h1Text;
        metaDesc.setAttribute('content', descriptionText);
        if (bodyEl) bodyEl.textContent = bodyText;
      }

      function buildContent(params: { marca: string; modelo: string; anio: string; combustible: string; transmision: string; }) {
        const { marca, modelo, anio, combustible, transmision } = params;

        // Helpers para armar frases naturales
        const partesTitulo: string[] = [];
        const partesDescripcion: string[] = [];
        const partesBody: string[] = [];

        // Base del H1 y textos
        let h1Base = 'Autos';
        if (marca) h1Base += ` ${marca}`;
        if (modelo) h1Base += ` ${modelo}`;
        let calificadores: string[] = [];
        if (anio) calificadores.push(`del ${anio}`);
        if (combustible) calificadores.push(`a ${combustible}`);
        if (transmision) calificadores.push(`con transmisión ${transmision}`);
        const sufijo = calificadores.length ? ` ${calificadores.join(' ')}` : '';

        const h1Text = `${h1Base}${sufijo} Usados en Venta`;

        // Meta description dinámica
        const descBase: string[] = [];
        if (marca && modelo) {
          descBase.push(`Encuentra el ${marca} ${modelo} usado ideal`);
        } else if (marca && anio) {
          descBase.push(`Encuentra autos usados ${marca} del año ${anio}`);
        } else if (marca) {
          descBase.push(`Descubre autos usados de la marca ${marca}`);
        } else {
          descBase.push('Encuentra los mejores autos usados en venta');
        }
        if (combustible) descBase.push(`con combustible ${combustible}`);
        if (transmision) descBase.push(`y transmisión ${transmision}`);
        const descriptionText = `${descBase.join(', ')}. Compara precios, versiones y características en nuestra plataforma.`;

        // Body dinámico
        const cuerpoIntro: string[] = [];
        if (marca && modelo) {
          cuerpoIntro.push(`Explora nuestra selección de autos usados ${marca} ${modelo}`);
        } else if (marca) {
          cuerpoIntro.push(`Explora nuestra selección de autos usados ${marca}`);
        } else {
          cuerpoIntro.push('Explora nuestra amplia selección de autos usados');
        }
        if (anio) cuerpoIntro.push(`del año ${anio}`);
        if (combustible) cuerpoIntro.push(`a ${combustible}`);
        if (transmision) cuerpoIntro.push(`con transmisión ${transmision}`);
        const bodyText = `${cuerpoIntro.join(' ')}. Contamos con ofertas actualizadas, información detallada y filtros avanzados para ayudarte a encontrar tu próximo vehículo.`;

        // Si no hay ningún filtro, usar genérico
        if (!marca && !modelo && !anio && !combustible && !transmision) {
          return {
            h1Text: `Autos Usados en Venta en España`,
            descriptionText: `Encuentra los mejores autos usados en venta en España. Explora nuestra amplia selección de vehículos, desde compactos hasta SUVs.`,
            bodyText: `Descubre una amplia oferta de autos usados en España, cuidadosamente seleccionados para ofrecerte calidad, confianza y precios competitivos. Ya sea que busques un compacto ágil para la ciudad, un sedán confortable o un SUV espacioso, aquí encontrarás opciones para cada necesidad.`,
          };
        }

        return { h1Text, descriptionText, bodyText };
      }

      function actualizarContenidoSEODinamico() {
        const params = getSearchParams();
        const content = buildContent(params);
        setSEOContent(content);
      }

      ;(window as any).actualizarContenidoSEODinamico = actualizarContenidoSEODinamico;

      function onDOMContentLoaded() {
        actualizarContenidoSEODinamico();
      }

      function onPopState() {
        actualizarContenidoSEODinamico();
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', onDOMContentLoaded, { once: true });
      } else {
        onDOMContentLoaded();
      }

      window.addEventListener('popstate', onPopState);

      return () => {
        window.removeEventListener('popstate', onPopState);
      };
    }, []);

    // Limpiar filtros del modal
    const handleModalClearFilters = () => {
      setModalMarca("");
      setModalModelo("");
      setModalAnio("");
      setModalCombustible("");
      setModalTransmision("");
      setModalSearch("");
      setModalPrecioRango(null);
      setModalMinPrice("");
      setModalMaxPrice("");
      setModalPriceRange([0, 1000000000]);
      setSearchParams({}, { replace: true });
      setModalFiltrosOpen(false);
    };

    // Aplicar filtros del modal
    const handleModalApplyFilters = () => {
      const params = new URLSearchParams();
      if (modalMarca) params.set("marca", modalMarca);
      if (modalModelo) params.set("modelo", modalModelo);
      if (modalAnio) params.set("anio", modalAnio);
      if (modalCombustible) params.set("combustible", modalCombustible);
      if (modalTransmision) params.set("transmision", modalTransmision);
      if (modalSearch) params.set("search", modalSearch);
      if (modalMinPrice) params.set("precioMin", modalMinPrice);
      if (modalMaxPrice) params.set("precioMax", modalMaxPrice);
      setSearchParams(params, { replace: true });
      setModalFiltrosOpen(false);
    };

    // Calcular el total de páginas
    const totalPages = Math.max(1, Math.ceil(totalAutos / limit));

    // Función para construir la URL de paginación
    const getPageUrl = (page: number) => {
      const params = new URLSearchParams(searchParams);
      params.set("page", page.toString());
      return `?${params.toString()}`;
    };

    // Función para formatear precio como moneda
    const formatPrice = (price: number | null) => {
      if (!price) return "-";
      return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(price);
    };

    // Función para formatear kilometraje
    const formatMileage = (km: number | null) => {
      if (!km) return "-";
      return new Intl.NumberFormat('es-CO').format(km) + " km";
    };

    // --- NUEVO LAYOUT UI ---
    return (
      <div className="min-h-screen bg-brand-bg flex flex-col gap-6 p-4 md:p-8">
        {/* Cabecera */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-2">
          <div className="flex items-center gap-4">
            <h1 id="seo-h1" className="text-3xl font-bold text-brand-title">Listado de Autos</h1>
            <span className="inline-block bg-brand-primary text-white text-sm font-semibold rounded-full px-3 py-1">{totalAutos}</span>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-primary text-brand-title font-semibold px-4 py-2 shadow-md hover:bg-brand-highlight focus:outline-none focus:ring-2 focus:ring-brand-highlight focus:ring-offset-2 transition w-full sm:w-auto text-base sm:text-base"
            onClick={() => navigate('/autos/nuevo')}
            style={{ minHeight: '40px', maxWidth: '100%' }}
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Agregar Auto
          </button>
        </div>

        {/* SEO Body estático inicial */}
        <div id="seo-body" className="text-sm text-brand-text bg-white rounded-xl border border-gray-200 shadow-sm p-4"></div>

        {/* Tarjetas de Métricas */}
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:pb-0 sm:mx-0">
          <div className="bg-white rounded-lg shadow-md p-3 min-w-[170px] flex flex-col items-start justify-center sm:p-6">
            <span className="text-xs text-brand-text font-semibold mb-1">Total Autos</span>
            <span className="text-lg font-bold text-brand-title">{totalAutos}</span>
            <span className="flex items-center text-green-600 text-xs mt-0.5"><svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12l5 5L20 7" /></svg>+5% este mes</span>
          </div>
          <div className="bg-white rounded-lg shadow-md p-3 min-w-[170px] flex flex-col items-start justify-center sm:p-6">
            <span className="text-xs text-brand-text font-semibold mb-1">Autos Disponibles</span>
            <span className="text-lg font-bold text-brand-title">{totalAutos}</span>
            <span className="flex items-center text-green-600 text-xs mt-0.5"><svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12l5 5L20 7" /></svg>+2% este mes</span>
          </div>
          <div className="bg-white rounded-lg shadow-md p-3 min-w-[170px] flex flex-col items-start justify-center sm:p-6">
            <span className="text-xs text-brand-text font-semibold mb-1">Autos Vendidos</span>
            <span className="text-lg font-bold text-brand-title">0</span>
            <span className="flex items-center text-green-600 text-xs mt-0.5"><svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12l5 5L20 7" /></svg>+0% este mes</span>
          </div>
        </div>

  {/* Barra de búsqueda y filtros (solo mobile) */}
  <div className="block sm:hidden mb-4">
    <div className="flex items-center bg-gray-100 rounded-xl shadow px-3 py-2 gap-2">
      <span className="text-gray-400">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" /></svg>
      </span>
      <input
        type="search"
        value={searchParams.get('search') || ''}
        onChange={e => {
          const params = new URLSearchParams(searchParams);
          if (e.target.value) {
            params.set('search', e.target.value);
          } else {
            params.delete('search');
          }
          setSearchParams(params, { replace: true });
        }}
        placeholder="Buscar auto..."
        className="flex-1 bg-transparent outline-none text-sm text-brand-title placeholder:text-gray-400"
      />
      {/* BOTÓN "FILTRADO JERÁRQUICO" (A MODIFICAR) */}
            <button
          type="button"
          onClick={() => setModalFiltrosJerarquicoOpen(true)}
          className="inline-flex items-center rounded-xl bg-brand-primary text-white px-4 py-2 text-sm font-semibold shadow-md hover:bg-brand-highlight focus:outline-none focus:ring-2 focus:ring-brand-highlight focus:ring-offset-2 transition"
          title="Filtrar"
        >
          Filtrar
        </button>
    </div>
  </div>

        {/* Barra de filtros horizontal (solo desktop/tablet) */}
        <div className="hidden sm:flex flex-col gap-2 mb-6">
          <div className="flex items-center gap-2 bg-white rounded-xl border border-gray-200 px-4 py-2 shadow-sm">
            {/* Input de búsqueda (sin funcionalidad por ahora) */}
            <div className="flex items-center flex-1">
              <svg className="w-5 h-5 text-gray-400 mr-2" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" /></svg>
              <input
                type="text"
                className="w-full bg-transparent outline-none text-sm text-brand-title placeholder:text-gray-400 focus:outline-none"
                placeholder="Buscar por marca, modelo o versión..."
                value={searchBarra}
                onChange={e => setSearchBarra(e.target.value)}
              />
            </div>
            {/* Select Marca */}
            <select
              className="ml-2 px-3 py-2 rounded-md border border-gray-200 bg-white text-sm text-brand-title focus:outline-none focus:ring-2 focus:ring-brand-highlight"
              value={marcaBarra}
              onChange={e => {
                setMarcaBarra(e.target.value);
                setModeloBarra("");
                setAnioBarra("");
              }}
            >
              <option value="">Marca</option>
              {marcas.map((m: string) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            {/* Select Modelo */}
            <select
              className="ml-2 px-3 py-2 rounded-md border border-gray-200 bg-white text-sm text-brand-title focus:outline-none focus:ring-2 focus:ring-brand-highlight"
              value={modeloBarra}
              onChange={e => {
                setModeloBarra(e.target.value);
                setAnioBarra("");
              }}
              disabled={!marcaBarra}
            >
              <option value="">Modelo</option>
              {modelosBarra.map((m: string) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            {/* Select Año */}
            <select
              className="ml-2 px-3 py-2 rounded-md border border-gray-200 bg-white text-sm text-brand-title focus:outline-none focus:ring-2 focus:ring-brand-highlight"
              value={anioBarra}
              onChange={e => setAnioBarra(e.target.value)}
              disabled={!marcaBarra || !modeloBarra}
              key={`${marcaBarra}-${modeloBarra}`}
            >
              <option value="">Año</option>
              {aniosBarra.map((a: string) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
            {/* Select Combustible */}
            <select
              className="ml-2 px-3 py-2 rounded-md border border-gray-200 bg-white text-sm text-brand-title focus:outline-none focus:ring-2 focus:ring-brand-highlight"
              value={combustibleBarra}
              onChange={e => setCombustibleBarra(e.target.value)}
            >
              <option value="">Combustible</option>
              {combustibles.map((c: string) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {/* Select Transmisión */}
            <select
              className="ml-2 px-3 py-2 rounded-md border border-gray-200 bg-white text-sm text-brand-title focus:outline-none focus:ring-2 focus:ring-brand-highlight"
              value={transmisionBarra}
              onChange={e => setTransmisionBarra(e.target.value)}
            >
              <option value="">Transmisión</option>
              {transmisiones.map((t: string) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {/* Botón Limpiar filtros */}
            <button
              type="button"
              className="ml-4 px-4 py-2 rounded-md border border-gray-200 bg-gray-50 text-sm text-brand-title hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-highlight"
              onClick={() => {
                setMarcaBarra("");
                setModeloBarra("");
                setAnioBarra("");
                setCombustibleBarra("");
                setTransmisionBarra("");
                setSearchBarra("");
                setSearchParams({}, { replace: true });
              }}
            >
              Limpiar filtros
            </button>
          </div>
        </div>

        {/* Lista de Autos como tabla moderna */}
        <div className="overflow-x-auto w-full">
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm min-w-[700px]">
            {/* Fila de títulos de columna */}
            <div className="grid grid-cols-[64px_1.5fr_0.8fr_0.7fr_0.9fr_0.9fr_0.7fr] items-center px-4 py-2 text-xs font-medium text-brand-text bg-gray-50 rounded-t-2xl">
              <div className="flex items-center">Foto</div>
              <div className="ml-6">Auto</div>
              <div className="text-right">Precio</div>
              <div className="text-center">Año</div>
              <div className="text-center">Km</div>
              <div className="text-center">Combustible</div>
              <div className="text-center">Acciones</div>
            </div>
            <div className="divide-y divide-gray-100">
              {autos.map((auto, idx) => (
                <div
                  key={auto.uuid}
                  className={`grid grid-cols-[64px_1.5fr_0.8fr_0.7fr_0.9fr_0.9fr_0.7fr] items-center px-4 py-2 text-sm hover:bg-gray-50 transition cursor-pointer ${idx === autos.length - 1 ? 'rounded-b-2xl' : ''}`}
                  onClick={() => navigate(`/autos/${auto.uuid}`)}
                >
                  {/* Imagen */}
                  <img
                    src={auto.url_img || '/images/placeholder.png'}
                    alt={`${auto.marca || 'Auto'} ${auto.modelo || ''}`}
                    className="w-16 h-10 object-cover rounded-md border border-gray-200 bg-brand-bg flex-shrink-0"
                  />
                  {/* Info principal */}
                  <div className="ml-6 flex flex-col justify-center min-w-0">
                    <span className="font-normal text-brand-title truncate text-sm">
                      {auto.marca || '-'} {auto.modelo || ''}
                    </span>
                    {auto.version && <span className="text-xs text-brand-text truncate">{auto.version}</span>}
                  </div>
                  {/* Precio */}
                  <div className="text-right">
                    <span className="text-black font-normal text-xs">{formatPrice(auto.precio)}</span>
                  </div>
                  {/* Año */}
                  <div className="text-center text-xs text-brand-text">
                    {auto.anio || '-'}
                  </div>
                  {/* Km */}
                  <div className="text-center text-xs text-brand-text">
                    {auto.km !== null ? formatMileage(auto.km) : '-'}
                  </div>
                  {/* Combustible */}
                  <div className="text-center text-xs text-brand-text">
                    {auto.combustible || '-'}
                  </div>
                  {/* Acciones */}
                  <div className="flex gap-2 justify-center">
                    <button
                      type="button"
                      className="p-2 rounded-md hover:bg-gray-100 text-gray-400 transition"
                      onClick={e => {
                        e.stopPropagation();
                        navigate(`/autos/${auto.uuid}`);
                      }}
                      title="Editar"
                    >
                      {/* Icono lápiz */}
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 5.487l1.65-1.65a1.875 1.875 0 112.652 2.652l-12.1 12.1a4.5 4.5 0 01-1.897 1.13l-2.516.754.754-2.516a4.5 4.5 0 011.13-1.897l12.1-12.1z" /></svg>
                    </button>
                    <button
                      type="button"
                      className="p-2 rounded-md hover:bg-gray-100 text-gray-400 transition"
                      title="Eliminar"
                      disabled
                    >
                      {/* Icono papelera */}
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3m2 0v14a2 2 0 01-2 2H8a2 2 0 01-2-2V7h12z" /></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Controles de Paginación */}
        <div className="mt-6 flex items-center justify-between bg-white rounded-2xl shadow-sm border border-gray-200 px-4 py-3">
          <div className="flex flex-1 justify-between sm:hidden">
            <button
              onClick={() => {
                const newPage = Math.max(1, currentPage - 1);
                navigate(getPageUrl(newPage));
              }}
              disabled={currentPage === 1}
              className="relative inline-flex items-center rounded-md border border-gray-200 bg-gray-50 px-4 py-2 text-xs font-medium text-brand-text hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-highlight focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Anterior
            </button>
            <button
              onClick={() => {
                const newPage = currentPage + 1;
                navigate(getPageUrl(newPage));
              }}
              disabled={currentPage === totalPages}
              className="relative ml-3 inline-flex items-center rounded-md border border-gray-200 bg-gray-50 px-4 py-2 text-xs font-medium text-brand-text hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-highlight focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Siguiente
            </button>
          </div>
          <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-brand-text">
                Mostrando {" "}
                <span className="font-medium text-brand-title">
                  {totalAutos > 0 ? (currentPage - 1) * limit + 1 : 0}
                </span>{" "}
                a {" "}
                <span className="font-medium text-brand-title">
                  {Math.min(currentPage * limit, totalAutos)}
                </span>{" "}
                de {" "}
                <span className="font-medium text-brand-title">{totalAutos}</span>{" "}
                resultados
              </p>
            </div>
            <div>
              <nav
                className="isolate inline-flex -space-x-px rounded-2xl shadow-sm border border-gray-200 bg-white"
                aria-label="Pagination"
              >
                <button
                  onClick={() => {
                    const newPage = Math.max(1, currentPage - 1);
                    navigate(getPageUrl(newPage));
                  }}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center rounded-l-2xl px-3 py-2 text-xs font-medium text-brand-text border border-gray-200 bg-gray-50 hover:bg-gray-100 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="sr-only">Anterior</span>
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
                <span className="relative inline-flex items-center px-4 py-2 text-xs font-semibold text-brand-title border-t border-b border-gray-200 bg-white focus:z-20 focus:outline-offset-0">
                  Página {currentPage} de {totalPages}
                </span>
                <button
                  onClick={() => {
                    const newPage = currentPage + 1;
                    navigate(getPageUrl(newPage));
                  }}
                  disabled={currentPage === totalPages}
                  className="relative inline-flex items-center rounded-r-2xl px-3 py-2 text-xs font-medium text-brand-text border border-gray-200 bg-gray-50 hover:bg-gray-100 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="sr-only">Siguiente</span>
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </nav>
            </div>
          </div>
        </div>

        {/* Modal de Filtros (Mobile) */}
        {modalFiltrosOpen && (
          <div
            className={`fixed inset-0 bg-black z-40 sm:hidden transition-opacity duration-500 ease-in-out ${modalFiltrosOpen ? 'bg-opacity-50' : 'bg-opacity-0'}`}
            onClick={() => setModalFiltrosOpen(false)}
            aria-modal="true"
          >
            <div
              className={`fixed bottom-0 left-0 right-0 h-[90vh] max-h-[90vh] bg-white rounded-t-xl shadow-lg flex flex-col transition-transform duration-500 ease-in-out transform ${modalFiltrosOpen ? 'translate-y-0' : 'translate-y-full'}`}
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center p-6 border-b border-brand-secondary">
                <h2 className="text-xl font-bold text-brand-title">Filtros</h2>
                <button
                  type="button"
                  onClick={() => setModalFiltrosOpen(false)}
                  className="p-1 rounded-full text-brand-text hover:bg-gray-100"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-6 flex-grow overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden max-h-full">
                {/* Input de búsqueda en el modal */}
                <div className="mb-6">
                  <div className="flex items-center bg-gray-100 rounded-xl px-3 py-2">
                    <svg className="w-5 h-5 text-gray-400 mr-2" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
                    </svg>
                    <input
                      type="text"
                      className="w-full bg-transparent outline-none text-sm text-brand-title placeholder:text-gray-400"
                      placeholder="Buscar por marca, modelo o versión..."
                      value={modalSearch}
                      onChange={e => setModalSearch(e.target.value)}
                    />
                  </div>
                </div>
                {/* Filtros anidados y lógica completa */}
                <FiltrosContent
                  loaderData={{ marcas, combustibles, transmisiones }}
                  marca={modalMarca}
                  setMarca={setModalMarca}
                  modelo={modalModelo}
                  setModelo={setModalModelo}
                  anio={modalAnio}
                  setAnio={setModalAnio}
                  modelosFetcher={modalModelosFetcher}
                  aniosFetcher={modalAniosFetcher}
                  modelos={modelos}
                  anios={anios}
                  precioRango={modalPrecioRango}
                  handlePrecioRangoClick={setModalPrecioRango}
                  minSlider={0}
                  maxSlider={1000000000}
                  priceRange={modalPriceRange}
                  setPriceRange={setModalPriceRange}
                  setMinPrice={setModalMinPrice}
                  setMaxPrice={setModalMaxPrice}
                  setPrecioRango={setModalPrecioRango}
                  formatPrice={(v: number) => v.toString()}
                  handleClearFilters={handleModalClearFilters}
                  combustible={modalCombustible}
                  setCombustible={setModalCombustible}
                  combustibles={combustibles}
                  transmision={modalTransmision}
                  setTransmision={setModalTransmision}
                  transmisiones={transmisiones}
                />
              </div>
              <div className="p-6 border-t border-brand-secondary bg-white">
                <button
                  type="button"
                  onClick={handleModalApplyFilters}
                  className="w-full inline-flex justify-center rounded-md border border-transparent bg-brand-primary px-4 py-2 text-base font-medium text-brand-title shadow-sm hover:bg-brand-secondary focus:outline-none focus:ring-2 focus:ring-brand-highlight focus:ring-offset-2"
                >
                  Aplicar Filtros
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Filtros Jerárquico Estilo Amazon */}
        <ModalFiltrosJerarquico
          isOpen={modalFiltrosJerarquicoOpen}
          onClose={() => setModalFiltrosJerarquicoOpen(false)}
          marcas={marcas}
          combustibles={combustibles}
          transmisiones={transmisiones}
        />
      </div>
    );
  }