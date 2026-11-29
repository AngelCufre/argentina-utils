// Archivo generado por scripts/build-geo.ts. No editar a mano.
// Datos de Georef (CC BY 4.0), modificados: se seleccionan campos, se ordenan
// por código y se agrega la región definida por el INDEC.

export const GEO_DATA_INFO = Object.freeze({
  "fuente": "Servicio Georef – argentina.gob.ar/georef",
  "url": "https://apis.datos.gob.ar/georef/api/v2.1/provincias?campos=id,nombre,nombre_completo,iso_id&max=100",
  "urlDepartamentos": "https://apis.datos.gob.ar/georef/api/v2.1/departamentos?campos=id,nombre,categoria,provincia.id&max=5000",
  "urlLocalidades": "https://apis.datos.gob.ar/georef/api/v2.1/localidades-censales?campos=id,nombre,departamento.id&max=5000",
  "licencia": "CC BY 4.0",
  "fuenteRegiones": "INDEC, metodología del IPC Nacional, Tabla 1",
  "urlRegiones": "https://www.indec.gob.ar/ftp/cuadros/economia/metodologia_ipc_nacional_05_17.pdf",
  "fechaGeneracion": "2026-11-29"
} as const);

export const PROVINCIAS_DATA = [
  {"nombre":"Ciudad Autónoma de Buenos Aires","nombreCompleto":"Ciudad Autónoma de Buenos Aires","iso":"AR-C","indec":"02","region":"GBA"},
  {"nombre":"Buenos Aires","nombreCompleto":"Provincia de Buenos Aires","iso":"AR-B","indec":"06","region":"PAMPEANA"},
  {"nombre":"Catamarca","nombreCompleto":"Provincia de Catamarca","iso":"AR-K","indec":"10","region":"NOA"},
  {"nombre":"Córdoba","nombreCompleto":"Provincia de Córdoba","iso":"AR-X","indec":"14","region":"PAMPEANA"},
  {"nombre":"Corrientes","nombreCompleto":"Provincia de Corrientes","iso":"AR-W","indec":"18","region":"NEA"},
  {"nombre":"Chaco","nombreCompleto":"Provincia del Chaco","iso":"AR-H","indec":"22","region":"NEA"},
  {"nombre":"Chubut","nombreCompleto":"Provincia del Chubut","iso":"AR-U","indec":"26","region":"PATAGONIA"},
  {"nombre":"Entre Ríos","nombreCompleto":"Provincia de Entre Ríos","iso":"AR-E","indec":"30","region":"PAMPEANA"},
  {"nombre":"Formosa","nombreCompleto":"Provincia de Formosa","iso":"AR-P","indec":"34","region":"NEA"},
  {"nombre":"Jujuy","nombreCompleto":"Provincia de Jujuy","iso":"AR-Y","indec":"38","region":"NOA"},
  {"nombre":"La Pampa","nombreCompleto":"Provincia de La Pampa","iso":"AR-L","indec":"42","region":"PAMPEANA"},
  {"nombre":"La Rioja","nombreCompleto":"Provincia de La Rioja","iso":"AR-F","indec":"46","region":"NOA"},
  {"nombre":"Mendoza","nombreCompleto":"Provincia de Mendoza","iso":"AR-M","indec":"50","region":"CUYO"},
  {"nombre":"Misiones","nombreCompleto":"Provincia de Misiones","iso":"AR-N","indec":"54","region":"NEA"},
  {"nombre":"Neuquén","nombreCompleto":"Provincia del Neuquén","iso":"AR-Q","indec":"58","region":"PATAGONIA"},
  {"nombre":"Río Negro","nombreCompleto":"Provincia de Río Negro","iso":"AR-R","indec":"62","region":"PATAGONIA"},
  {"nombre":"Salta","nombreCompleto":"Provincia de Salta","iso":"AR-A","indec":"66","region":"NOA"},
  {"nombre":"San Juan","nombreCompleto":"Provincia de San Juan","iso":"AR-J","indec":"70","region":"CUYO"},
  {"nombre":"San Luis","nombreCompleto":"Provincia de San Luis","iso":"AR-D","indec":"74","region":"CUYO"},
  {"nombre":"Santa Cruz","nombreCompleto":"Provincia de Santa Cruz","iso":"AR-Z","indec":"78","region":"PATAGONIA"},
  {"nombre":"Santa Fe","nombreCompleto":"Provincia de Santa Fe","iso":"AR-S","indec":"82","region":"PAMPEANA"},
  {"nombre":"Santiago del Estero","nombreCompleto":"Provincia de Santiago del Estero","iso":"AR-G","indec":"86","region":"NOA"},
  {"nombre":"Tucumán","nombreCompleto":"Provincia de Tucumán","iso":"AR-T","indec":"90","region":"NOA"},
  {"nombre":"Tierra del Fuego, Antártida e Islas del Atlántico Sur","nombreCompleto":"Provincia de Tierra del Fuego, Antártida e Islas del Atlántico Sur","iso":"AR-V","indec":"94","region":"PATAGONIA"},
] as const;
