// Utility functions for dynamic filtering

/**
 * Get slug from name for a given table
 */
async function getSlugFromName(supabase, tableName, name) {
  try {
    const { data, error } = await supabase
      .from(tableName)
      .select('slug')
      .ilike('nombre', name)
      .single();
    
    if (error || !data) {
      // If not found, create a slug from the name
      return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    }
    
    return data.slug;
  } catch (error) {
    console.error(`Error getting slug for ${tableName}:`, error);
    return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  }
}

/**
 * Get name from slug for a given table
 */
async function getNameFromSlug(supabase, tableName, slug) {
  try {
    const { data, error } = await supabase
      .from(tableName)
      .select('nombre')
      .eq('slug', slug)
      .single();
    
    if (error || !data) {
      // If not found, convert slug back to readable format
      return slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
    
    return data.nombre;
  } catch (error) {
    console.error(`Error getting name for ${tableName}:`, error);
    return slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }
}

/**
 * Get dynamic filter options based on current filters and available data
 * This ensures only options with actual data are shown
 */
export async function getDynamicFilterOptions(supabase, currentFilters = {}) {
  const options = {
    provincias: [],
    perfiles: [],
    categorias: [],
    tags: []
  };

  try {
    // Helper function to build base query with all filters except the current one
    const buildBaseQuery = (excludeFilter = null) => {
      let query = supabase.from("viviendas_test").select("id, titulo, direccion, descripcion");
      
      // Apply all current filters except the one we're building options for
      Object.entries(currentFilters).forEach(([key, value]) => {
        if (value && key !== excludeFilter) {
          switch (key) {
            case 'provincia':
              query = query.ilike("direccion", `%${value}%`);
              break;
            case 'perfil':
              query = query.ilike("titulo", `%${value}%`);
              break;
            case 'categoria':
              query = query.ilike("titulo", `%${value}%`);
              break;
            case 'tag':
              query = query.ilike("descripcion", `%${value}%`);
              break;
          }
        }
      });
      
      return query;
    };

    // Get available provinces (independent of other filters except provincia itself)
    const provinciaQuery = buildBaseQuery('provincia');
    const { data: provinciaData } = await provinciaQuery;
    
    if (provinciaData) {
      const provinciaMatches = provinciaData
        .map(item => {
          // Extract province from direccion - assuming it's at the end
          const parts = item.direccion?.split(',').map(p => p.trim());
          return parts?.[parts.length - 1]; // Last part is usually the province
        })
        .filter(Boolean);
      
      options.provincias = Array.from(new Set(provinciaMatches)).slice(0, 20);
    }

    // Get available perfiles (independent, based on other active filters)
    const perfilQuery = buildBaseQuery('perfil');
    const { data: perfilData } = await perfilQuery;
    
    if (perfilData) {
      const perfilMatches = perfilData
        .map(item => item.titulo?.split(' ')[0]) // First word of titulo
        .filter(Boolean);
      
      options.perfiles = Array.from(new Set(perfilMatches)).slice(0, 20);
    }

    // Get available categorias (independent, based on other active filters)
    const categoriaQuery = buildBaseQuery('categoria');
    const { data: categoriaData } = await categoriaQuery;
    
    if (categoriaData) {
      const categoriaMatches = categoriaData
        .map(item => item.titulo?.split(' ')[1]) // Second word of titulo
        .filter(Boolean);
      
      options.categorias = Array.from(new Set(categoriaMatches)).slice(0, 20);
    }

    // Get available tags (independent, based on other active filters)
    const tagQuery = buildBaseQuery('tag');
    const { data: tagData } = await tagQuery;
    
    if (tagData) {
      const tagMatches = tagData
        .map(item => {
          // Extract meaningful keywords from descripcion
          const words = item.descripcion?.toLowerCase().split(/\s+/) || [];
          return words.filter(word => 
            word.length > 3 && 
            !['casa', 'piso', 'vivienda', 'hogar', 'esta', 'tiene', 'cuenta', 'para', 'desde', 'hasta'].includes(word)
          );
        })
        .flat()
        .filter(Boolean);
      
      options.tags = Array.from(new Set(tagMatches)).slice(0, 20);
    }

  } catch (error) {
    console.error("Error getting dynamic filter options:", error);
  }

  return options;
}

/**
 * Build a friendly URL from filter object
 */
export async function buildFriendlyUrl(filters, supabase) {
  const urlSegments = [];
  
  // Define the order of filters in the URL - this order must be consistent
  // for the parser to correctly identify which value corresponds to which filter
  const filterOrder = ['provincia', 'perfil', 'categoria', 'tag'];
  
  // Add segments for filters that have values, using real slugs from database
  for (const filterType of filterOrder) {
    const value = filters[filterType];
    if (value && value.trim() !== '') {
      let slug;
      
      switch (filterType) {
        case 'provincia':
          slug = await getSlugFromName(supabase, 'provincias_test', value);
          break;
        case 'perfil':
          slug = await getSlugFromName(supabase, 'perfiles_test', value);
          break;
        case 'categoria':
          slug = await getSlugFromName(supabase, 'categorias_test', value);
          break;
        case 'tag':
          slug = await getSlugFromName(supabase, 'tags_test', value);
          break;
        default:
          slug = value.toLowerCase().replace(/\s+/g, '-');
      }
      
      urlSegments.push(encodeURIComponent(slug));
    }
  }
  
  return urlSegments.length > 0 ? `/empresa/filtro/${urlSegments.join('/')}` : '/empresa/filtro';
}

/**
 * Build friendly URL synchronously (for frontend use)
 * This creates a temporary URL that will be resolved on the server
 */
export function buildFriendlyUrlSync(filters) {
  const urlSegments = [];
  
  // Define the order of filters in the URL
  const filterOrder = ['provincia', 'perfil', 'categoria', 'tag'];
  
  // Add segments for filters that have values, using temporary slugs
  filterOrder.forEach(filterType => {
    const value = filters[filterType];
    if (value && value.trim() !== '') {
      // Create temporary slug that will be resolved on the server
      const tempSlug = value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      urlSegments.push(encodeURIComponent(tempSlug));
    }
  });
  
  return urlSegments.length > 0 ? `/empresa/filtro/${urlSegments.join('/')}` : '/empresa/filtro';
}

/**
 * Parse filter parameters from URL path
 */
export async function parseFilterParams(params, supabase) {
  const filters = {};
  const pathSegments = params["*"]?.split('/').filter(Boolean) || [];
  
  console.log("Parsing URL segments:", pathSegments);
  
  // Parse path segments by position
  // Since we only include active filters in the URL, we need to map them back to their types
  const filterOrder = ['provincia', 'perfil', 'categoria', 'tag'];
  
  for (let index = 0; index < pathSegments.length && index < filterOrder.length; index++) {
    const filterType = filterOrder[index];
    const slug = decodeURIComponent(pathSegments[index]);
    
    if (slug && slug.trim() !== '') {
      let name;
      
      switch (filterType) {
        case 'provincia':
          name = await getNameFromSlug(supabase, 'provincias_test', slug);
          break;
        case 'perfil':
          name = await getNameFromSlug(supabase, 'perfiles_test', slug);
          break;
        case 'categoria':
          name = await getNameFromSlug(supabase, 'categorias_test', slug);
          break;
        case 'tag':
          name = await getNameFromSlug(supabase, 'tags_test', slug);
          break;
        default:
          name = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      }
      
      filters[filterType] = name;
      console.log(`Parsed filter: ${filterType} = ${name} (from slug: ${slug})`);
    }
  }
  
  console.log("Final parsed filters:", filters);
  return filters;
}

/**
 * Get count of results for given filters
 */
export async function getFilterCount(supabase, filters) {
  try {
    let countQuery = supabase
      .from("viviendas_test")
      .select("id", { count: "exact", head: true });
    
    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        switch (key) {
          case 'provincia':
            countQuery = countQuery.ilike("direccion", `%${value}%`);
            break;
          case 'perfil':
            countQuery = countQuery.ilike("titulo", `%${value}%`);
            break;
          case 'categoria':
            countQuery = countQuery.ilike("titulo", `%${value}%`);
            break;
          case 'tag':
            countQuery = countQuery.ilike("descripcion", `%${value}%`);
            break;
        }
      }
    });

    const { count, error } = await countQuery;
    if (error) {
      console.error("Error getting filter count:", error);
      return 0;
    }
    return count || 0;
  } catch (error) {
    console.error("Error getting filter count:", error);
    return 0;
  }
}
