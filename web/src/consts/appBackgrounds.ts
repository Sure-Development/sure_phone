export const routeBackgrounds: Record<string, string> = {
  '/': 'linear-gradient(150deg, #243143 0%, #44546a 45%, #c79a5b 100%)',
  '/contacts': '#f8f8f9',
  '/call': '#000000',
  '/instagram': '#ffffff',
  '/x': '#000000',
  '/messages': '#f8f8f9',
  '/bank': '#e9f5f1',
  '/bank/transfer': '#f8f8f9',
  '/calculator': '#f7f7f7',
  '/devtools': '#111827',
  '/settings': '#f2f2f7',
  '/photos': '#ffffff',
}

export const getRouteBackground = (pathname: string, fallback: string) => routeBackgrounds[pathname] ?? fallback
