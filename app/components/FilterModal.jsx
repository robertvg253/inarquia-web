import { useState, useEffect } from "react";
import { useFetcher } from "react-router-dom";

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
    color: #8B4513;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  
  .filtro-contador {
    background: #D2691E;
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
    color: #8B4513;
    font-weight: 600;
  }
  
  .menu-item.active::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 4px;
    background-color: #D2691E;
  }
  
  .content-title {
    font-size: 18px;
    font-weight: 600;
    color: #8B4513;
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
    border-color: #D2691E;
    background-color: #fef7f0;
  }
  
  .opcion-pill.selected {
    border-color: #D2691E;
    background-color: #D2691E;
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
    color: #D2691E;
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
    background-color: #D2691E;
    color: white;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    font-size: small;
  }
  
  .btn-mostrar-resultados:hover {
    background-color: #B8860B;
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

export default function FilterModal({ isOpen, onClose, provincias, categorias, tags, perfiles = [], currentFilters = {}, onFiltersChange }) {
  const [categoriaActiva, setCategoriaActiva] = useState('provincia');
  
  const [tempFilters, setTempFilters] = useState(() => ({
    provincia: currentFilters.provincia || '',
    perfil: currentFilters.perfil || '',
    categoria: currentFilters.categoria || '',
    tag: currentFilters.tag || '',
  }));

  useEffect(() => {
    if (isOpen) {
      setTempFilters({
        provincia: currentFilters.provincia || '',
        perfil: currentFilters.perfil || '',
        categoria: currentFilters.categoria || '',
        tag: currentFilters.tag || '',
      });
      if (currentFilters.provincia) {
        setCategoriaActiva('provincia');
      } else if (currentFilters.categoria) {
        setCategoriaActiva('categoria');
      } else if (currentFilters.tag) {
        setCategoriaActiva('tag');
      } else {
        setCategoriaActiva('provincia');
      }
    }
  }, [isOpen, currentFilters]);

  const countFetcher = useFetcher();
  useEffect(() => {
    const url = new URLSearchParams(tempFilters);
    url.set('forCount', 'true');
    countFetcher.load(`?${url.toString()}`);
  }, [tempFilters]);

  // Usar las opciones dinámicas que vienen como props
  const perfilesDisponibles = perfiles;
  const categoriasDisponibles = categorias;

  const handleFiltroClick = (tipo, valor) => {
    setTempFilters(prev => {
      const nuevoValor = prev[tipo] === valor ? '' : valor;
      return { ...prev, [tipo]: nuevoValor };
    });
  };

  const limpiarFiltros = () => {
    setTempFilters({
      provincia: '',
      perfil: '',
      categoria: '',
      tag: '',
    });
  };

  const aplicarFiltros = () => {
    const newFilters = {};
    if (tempFilters.provincia) newFilters.provincia = tempFilters.provincia;
    if (tempFilters.perfil) newFilters.perfil = tempFilters.perfil;
    if (tempFilters.categoria) newFilters.categoria = tempFilters.categoria;
    if (tempFilters.tag) newFilters.tag = tempFilters.tag;
    
    if (onFiltersChange) {
      onFiltersChange(newFilters);
    }
    onClose();
  };

  const totalFiltrosActivos = Object.values(tempFilters).filter(Boolean).length;
  const resultadosEstimados = countFetcher.data?.count ?? 0;
  
  if (!isOpen) return null;

  const renderContent = () => {
    switch (categoriaActiva) {
      case 'provincia':
        return (
          <>
            <h2 className="content-title">Provincias</h2>
            {!tempFilters.provincia && (
              <div className="opciones-grid">
                {provincias.map((provincia) => (
                  <button
                    key={provincia}
                    className={`opcion-pill ${tempFilters.provincia === provincia ? 'selected' : ''}`}
                    onClick={() => handleFiltroClick('provincia', provincia)}
                  >
                    {provincia}
                  </button>
                ))}
              </div>
            )}
            {tempFilters.provincia && (
              <>
                <div className="filtros-seleccionados-header">
                  <h3 className="filtros-seleccionados-label">{tempFilters.provincia}</h3>
                  <button className="filtros-seleccionados-remove" onClick={() => handleFiltroClick('provincia', '')}>Cambiar</button>
                </div>
                <h3 className="content-title">Perfiles de {tempFilters.provincia}</h3>
                <div className="opciones-grid">
                  {perfilesDisponibles.map((perfil) => (
                    <button
                      key={perfil}
                      className={`opcion-pill ${tempFilters.perfil === perfil ? 'selected' : ''}`}
                      onClick={() => handleFiltroClick('perfil', perfil)}
                    >
                      {perfil}
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        );
      case 'categoria':
        return (
          <>
            <h2 className="content-title">Categorías</h2>
            <div className="opciones-grid">
              {categorias.map((categoria) => (
                <button
                  key={categoria}
                  className={`opcion-pill ${tempFilters.categoria === categoria ? 'selected' : ''}`}
                  onClick={() => handleFiltroClick('categoria', categoria)}
                >
                  {categoria}
                </button>
              ))}
            </div>
          </>
        );
      case 'tag':
        return (
          <>
            <h2 className="content-title">Tags</h2>
            <div className="opciones-grid">
              {tags.map((tag) => (
                <button
                  key={tag}
                  className={`opcion-pill ${tempFilters.tag === tag ? 'selected' : ''}`}
                  onClick={() => handleFiltroClick('tag', tag)}
                >
                  {tag}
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
                className={`menu-item ${categoriaActiva === 'provincia' ? 'active' : ''}`}
                onClick={() => setCategoriaActiva('provincia')}
              >
                <span>Provincias</span>
                {tempFilters.provincia && <span style={{ marginLeft: 'auto', marginRight: '8px', fontSize: '12px', fontWeight: 'normal', color: '#6b7280' }}>1</span>}
              </button>
              <button
                className={`menu-item ${categoriaActiva === 'categoria' ? 'active' : ''}`}
                onClick={() => setCategoriaActiva('categoria')}
              >
                <span>Categorías</span>
                {tempFilters.categoria && <span style={{ marginLeft: 'auto', marginRight: '8px', fontSize: '12px', fontWeight: 'normal', color: '#6b7280' }}>1</span>}
              </button>
              <button
                className={`menu-item ${categoriaActiva === 'tag' ? 'active' : ''}`}
                onClick={() => setCategoriaActiva('tag')}
              >
                <span>Tags</span>
                {tempFilters.tag && <span style={{ marginLeft: 'auto', marginRight: '8px', fontSize: '12px', fontWeight: 'normal', color: '#6b7280' }}>1</span>}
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
}
