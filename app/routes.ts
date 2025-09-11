import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/_index.jsx"),
  route("viviendas", "routes/viviendas.jsx"),
  route("empresa/filtro/*", "routes/empresa/filtro/route.jsx")
] satisfies RouteConfig;
