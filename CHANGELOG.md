# Cambios

## 0.3.2

- Localidades censales en el nuevo punto de entrada `argentina-utils/geo/localidades`: `findLocalidades` y `getLocalidad`, asíncronas y con carga diferida de los datos.
- `GEO_DATA_INFO` suma `urlLocalidades`.
- Presupuesto de tamaño, controlado con `npm run check:size`.

## 0.3.1

- Departamentos, partidos y comunas en el nuevo punto de entrada `argentina-utils/geo`: `getDepartamentos` y `findDepartamento`.
- `GEO_DATA_INFO` suma `urlDepartamentos`.

## 0.3.0

- Teléfonos: `parsePhone`, `isValidPhone` y `formatPhone`.
- Provincias: `provincias`, `findProvincia`, `getProvincia`, `getProvinciaByIso` y `getProvinciaByIndec`, generadas desde la API Georef (CC BY 4.0).
- Regiones del INDEC: `getRegion` y `getProvinciasByRegion`.
- `GEO_DATA_INFO` con las fuentes, la licencia y la fecha de generación de los datos.

## 0.2.0

- CBU/CVU: `isValidCbu` y `parseCbu`.
- Patentes: `isValidPatente` y `parsePatente`.
- Número de chasis: `isValidVin` y `normalizeVin`, con dígito verificador opcional.

## 0.1.0

- CUIT/CUIL y DNI.
