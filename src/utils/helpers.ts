export function toTitleCase(str: string): string {
  if (!str) return '';
  // Skip emails, URLs, alphanumeric codes like EMP001, IFSC, PAN
  if (str.includes('@') || str.includes('://') || /^[A-Z0-9_-]{4,}$/.test(str)) {
    return str;
  }
  return str
    .toLowerCase()
    .split(' ')
    .map(word => {
      if (!word) return '';
      if (word.includes('-')) {
        return word.split('-').map(w => w ? w.charAt(0).toUpperCase() + w.slice(1) : '').join('-');
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}
