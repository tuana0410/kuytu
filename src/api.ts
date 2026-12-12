/**
 * Anahtar gerektirmeyen ücretsiz veri kaynakları:
 *  - Kitap: Google Books + Open Library
 *  - Film: iTunes Search API
 *  - Dizi: TVmaze
 */

export type BookHit = { key: string; title: string; author: string; pages: number | null; genre: string; cover?: string; year?: string }
export type ScreenHit = { key: string; title: string; year: string; genre: string; cover?: string; type: 'film' | 'dizi' }

async function getJSON(url: string, signal?: AbortSignal) {
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error('HTTP ' + res.status)
  return res.json()
}

const https = (u?: string) => (u ? u.replace(/^http:\/\//, 'https://') : undefined)

export async function searchBooks(q: string, signal?: AbortSignal): Promise<BookHit[]> {
  const enc = encodeURIComponent(q.trim())

  const google = getJSON(`https://www.googleapis.com/books/v1/volumes?q=${enc}&maxResults=8&printType=books`, signal).then(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (d: any): BookHit[] =>
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (d.items ?? []).map((it: any) => {
        const v = it.volumeInfo ?? {}
        return {
          key: 'g' + it.id,
          title: v.title ?? '',
          author: (v.authors ?? []).join(', '),
          pages: v.pageCount > 0 ? v.pageCount : null,
          genre: (v.categories ?? [])[0] ?? '',
          cover: https(v.imageLinks?.thumbnail ?? v.imageLinks?.smallThumbnail)?.replace('&edge=curl', ''),
          year: (v.publishedDate ?? '').slice(0, 4),
        }
      }),
  )

  const openLib = getJSON(
    `https://openlibrary.org/search.json?q=${enc}&limit=8&fields=key,title,author_name,cover_i,number_of_pages_median,first_publish_year,subject`,
    signal,
  ).then(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (d: any): BookHit[] =>
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (d.docs ?? []).map((x: any) => ({
        key: 'o' + x.key,
        title: x.title ?? '',
        author: (x.author_name ?? []).slice(0, 2).join(', '),
        pages: x.number_of_pages_median ?? null,
        genre: (x.subject ?? [])[0] ?? '',
        cover: x.cover_i ? `https://covers.openlibrary.org/b/id/${x.cover_i}-M.jpg` : undefined,
        year: x.first_publish_year ? String(x.first_publish_year) : '',
      })),
  )

  const [a, b] = await Promise.allSettled([google, openLib])
  if (a.status === 'rejected' && b.status === 'rejected') throw a.reason
  const all = [...(a.status === 'fulfilled' ? a.value : []), ...(b.status === 'fulfilled' ? b.value : [])]
  const seen = new Set<string>()
  const out: BookHit[] = []
  for (const h of all) {
    if (!h.title) continue
    const k = (h.title + '|' + h.author).toLocaleLowerCase('tr')
    if (seen.has(k)) continue
    seen.add(k)
    out.push(h)
  }
  // kapaklı sonuçlar önce
  return out.sort((x, y) => Number(!!y.cover) - Number(!!x.cover)).slice(0, 10)
}

export async function searchMovies(q: string, signal?: AbortSignal): Promise<ScreenHit[]> {
  const d = await getJSON(`https://itunes.apple.com/search?term=${encodeURIComponent(q.trim())}&media=movie&entity=movie&country=tr&limit=10`, signal)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (d.results ?? []).map((r: any) => ({
    key: 'i' + r.trackId,
    title: r.trackName ?? '',
    year: (r.releaseDate ?? '').slice(0, 4),
    genre: r.primaryGenreName ?? '',
    cover: r.artworkUrl100 ? r.artworkUrl100.replace('100x100bb', '400x600bb') : undefined,
    type: 'film' as const,
  }))
}

export async function searchShows(q: string, signal?: AbortSignal): Promise<ScreenHit[]> {
  const d = await getJSON(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q.trim())}`, signal)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (d ?? []).slice(0, 10).map((x: any) => ({
    key: 't' + x.show.id,
    title: x.show.name ?? '',
    year: (x.show.premiered ?? '').slice(0, 4),
    genre: (x.show.genres ?? [])[0] ?? '',
    cover: https(x.show.image?.medium),
    type: 'dizi' as const,
  }))
}
