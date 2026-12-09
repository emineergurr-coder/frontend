export function apiDateToInput(date: string): string {
  if (!date) return "";
  const parts = date.split("-");
  if (parts.length === 3 && parts[0].length === 2) {
    const [day, month, year] = parts;
    return `${year}-${month}-${day}`;
  }
  return date;
}

export function inputDateToApi(date: string): string {
  if (!date) return "";
  const parts = date.split("-");
  if (parts.length === 3 && parts[0].length === 4) {
    const [year, month, day] = parts;
    return `${day}-${month}-${year}`;
  }
  return date;
}

export function formatDate(date: string): string {
  if (!date) return "";
  const parts = date.split("-");
  if (parts.length === 3) {
    if (parts[0].length === 4) {
      const [year, month, day] = parts;
      return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    }
    const [day, month, year] = parts;
    return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  return date;
}