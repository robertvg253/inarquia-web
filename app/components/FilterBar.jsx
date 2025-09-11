import { useState, useEffect } from "react";
import { useFetcher } from "react-router-dom";
import { buildFriendlyUrl } from "../utils/filterUtils";

export default function FilterBar({ provincias, categorias, tags, perfiles = [], currentFilters = {}, onFiltersChange }) {
  // Estados para los filtros
  const [provinciaBarra, setProvinciaBarra] = useState(currentFilters.provincia || "");
  const [perfilBarra, setPerfilBarra] = useState(currentFilters.perfil || "");
  const [categoriaBarra, setCategoriaBarra] = useState(currentFilters.categoria || "");
  const [tagBarra, setTagBarra] = useState(currentFilters.tag || "");

  // Usar las opciones dinámicas que vienen como props
  const perfilesBarra = perfiles;
  const categoriasBarra = categorias;

  // Sincronizar con currentFilters cuando cambien
  useEffect(() => {
    setProvinciaBarra(currentFilters.provincia || "");
    setPerfilBarra(currentFilters.perfil || "");
    setCategoriaBarra(currentFilters.categoria || "");
    setTagBarra(currentFilters.tag || "");
  }, [currentFilters]);

  // Ya no necesitamos efectos para cargar datos anidados - todo viene del loader como props independientes

  // Función para actualizar filtros
  const updateFilters = (newFilters) => {
    if (onFiltersChange) {
      onFiltersChange(newFilters);
    }
  };

  // Efecto para actualizar filtros cuando cambien los valores locales
  useEffect(() => {
    const newFilters = {
      provincia: provinciaBarra || undefined,
      perfil: perfilBarra || undefined,
      categoria: categoriaBarra || undefined,
      tag: tagBarra || undefined,
    };
    
    // Solo actualizar si hay cambios
    const hasChanges = Object.keys(newFilters).some(key => 
      (newFilters[key] || '') !== (currentFilters[key] || '')
    );
    
    if (hasChanges) {
      updateFilters(newFilters);
    }
  }, [provinciaBarra, perfilBarra, categoriaBarra, tagBarra]);

  const limpiarFiltros = () => {
    setProvinciaBarra("");
    setPerfilBarra("");
    setCategoriaBarra("");
    setTagBarra("");
    updateFilters({});
  };

  return (
    <div className="hidden sm:block mb-6">
      <div className="bg-white border border-gray-200 rounded-lg px-6 py-6 shadow-sm">
        <div className="flex items-center gap-4">
          {/* Select Provincia */}
          <select
            className="px-5 py-4 rounded-md border border-gray-200 bg-white text-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary min-w-[160px] font-medium"
            value={provinciaBarra}
          onChange={e => setProvinciaBarra(e.target.value)}
          >
            <option value="">Provincia</option>
            {provincias.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          
          {/* Select Perfil */}
          <select
            className="px-5 py-4 rounded-md border border-gray-200 bg-white text-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary min-w-[140px] disabled:bg-gray-50 disabled:text-gray-400 font-medium"
            value={perfilBarra}
          onChange={e => setPerfilBarra(e.target.value)}
          >
            <option value="">Tipo</option>
            {perfilesBarra.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          
          {/* Select Categoría */}
          <select
            className="px-5 py-4 rounded-md border border-gray-200 bg-white text-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary min-w-[150px] disabled:bg-gray-50 disabled:text-gray-400 font-medium"
            value={categoriaBarra}
            onChange={e => setCategoriaBarra(e.target.value)}
          >
            <option value="">Categoría</option>
            {categoriasBarra.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          
          {/* Select Tag */}
          <select
            className="px-5 py-4 rounded-md border border-gray-200 bg-white text-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary min-w-[120px] font-medium"
            value={tagBarra}
            onChange={e => setTagBarra(e.target.value)}
          >
            <option value="">Tag</option>
            {tags.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          
          {/* Botón Limpiar filtros */}
          <button
            type="button"
            className="px-8 py-4 rounded-md border border-gray-200 bg-white text-lg text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition-colors duration-200 font-semibold"
            onClick={limpiarFiltros}
          >
            Limpiar filtros
          </button>
        </div>
      </div>
    </div>
  );
}
