// The portable build supplies these as data URLs. Vite serves identical files in web builds.
function asset(name:string) {
  return document.getElementById('asset-' + name)?.textContent || import.meta.env.BASE_URL + name
}

export const coverArt = asset('oxford.webp')
export const bookIcon = asset('book.svg')
export function workbookFile() {
  return asset('English-Lab-Workbook.pdf')
}
