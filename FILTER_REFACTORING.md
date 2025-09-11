# Refactoring de Filtros y URLs Amigables para Inarquia

## Resumen de Cambios

Se ha refactorizado completamente el sistema de filtrado de Inarquia para implementar URLs amigables y una experiencia de usuario más fluida.

## Nueva Estructura de URLs

### Antes (Query Parameters)
```
/viviendas?provincia=barcelona&perfil=chalet&categoria=moderno
```

### Después (URLs Amigables)
```
/empresa/filtro/provincia/barcelona/tipo/chalet/categoria/moderno
```

## Estructura de Archivos

### Nuevos Archivos Creados
- `app/routes/empresa/filtro/route.jsx` - Ruta principal para el filtrado
- `app/utils/filterUtils.js` - Utilidades para manejo de filtros y URLs

### Archivos Modificados
- `app/routes.ts` - Agregada nueva ruta con wildcard
- `app/routes/viviendas.jsx` - Convertido a redirect hacia nueva ruta
- `app/components/FilterBar.jsx` - Actualizado para usar nuevas URLs
- `app/components/FilterModal.jsx` - Actualizado para usar nuevas URLs

## Características Implementadas

### 1. URLs Limpias y Amigables
- Estructura: `/empresa/filtro/provincia/barcelona/tipo/chalet`
- Los filtros se ordenan de forma consistente
- URLs legibles y compartibles
- Soporte para múltiples filtros en cualquier orden

### 2. Filtros Independientes
- Los usuarios pueden seleccionar filtros en cualquier orden
- La URL se construye de forma consecuente
- No hay dependencias rígidas entre filtros

### 3. Opciones de Filtro Dinámicas
- Solo se muestran opciones que tienen datos disponibles
- Los perfiles se cargan dinámicamente basados en la provincia seleccionada
- Las categorías se cargan dinámicamente basadas en provincia y perfil
- Evita que el usuario seleccione filtros sin resultados

### 4. Compatibilidad con URLs Antiguas
- Las URLs antiguas (`/viviendas?provincia=barcelona`) se redirigen automáticamente
- Preserva parámetros de paginación
- Migración transparente para usuarios existentes

## Funciones de Utilidad

### `buildFriendlyUrl(filters)`
Convierte un objeto de filtros en una URL amigable.

### `parseFilterParams(params)`
Extrae filtros de los parámetros de la URL.

### `getDynamicFilterOptions(supabase, currentFilters)`
Obtiene opciones de filtro dinámicas basadas en los filtros actuales.

### `getFilterCount(supabase, filters)`
Obtiene el conteo de resultados para un conjunto de filtros.

## Mapeo de Filtros

| Filtro Interno | URL Amigable | Descripción |
|----------------|--------------|-------------|
| `provincia`    | `provincia`  | Provincia de la vivienda |
| `perfil`       | `tipo`       | Tipo de vivienda (Chalet, Piso, etc.) |
| `categoria`    | `categoria`  | Categoría de la vivienda |
| `tag`          | `tag`        | Etiquetas de la vivienda |

## Ejemplos de URLs

```
/empresa/filtro                                    # Sin filtros
/empresa/filtro/barcelona                          # Solo provincia
/empresa/filtro/chalet                             # Solo tipo
/empresa/filtro/barcelona/chalet                   # Provincia + tipo
/empresa/filtro/barcelona/chalet/nueva             # Provincia + tipo + categoría
/empresa/filtro/barcelona/chalet/nueva/centro      # Todos los filtros
```

**Nota**: Los filtros se ordenan por posición: provincia, perfil, categoría, tag. El orden es fijo para garantizar la correcta interpretación de la URL.

## Beneficios

1. **SEO Mejorado**: URLs más descriptivas y amigables
2. **UX Mejorada**: URLs legibles y compartibles
3. **Flexibilidad**: Filtros independientes y dinámicos
4. **Mantenibilidad**: Código modular y reutilizable
5. **Compatibilidad**: Redirección automática de URLs antiguas

## Próximos Pasos

1. Probar la funcionalidad completa
2. Optimizar consultas de base de datos si es necesario
3. Agregar más tipos de filtros según necesidades
4. Implementar caché para opciones de filtro frecuentes
