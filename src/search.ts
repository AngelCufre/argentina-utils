/** Clave de búsqueda: sin tildes, puntos ni espacios repetidos, y en minúsculas. Uso interno. */
export function toSearchKey(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ.]/g, "")
    .replace(/ +/g, " ")
    .trim()
    .toLowerCase();
}
