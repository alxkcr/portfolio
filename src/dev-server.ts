/** The path of a request to the dev server, without its query string: what the dev middlewares match on. */
export function requestPath(url: string | undefined): string {
  return url?.split("?")[0] ?? "";
}
