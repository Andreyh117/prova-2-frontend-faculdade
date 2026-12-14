/** Lê o cabeçalho Cookie ("a=1; b=2") e devolve { a: "1", b: "2" } */
export function parseCookies(header = '') {
    const cookies = {}

    for (const part of header.split(';')) {
        const [name, ...rest] = part.trim().split('=')

        if (!name) {
            continue
        }

        cookies[name] = decodeURIComponent(rest.join('='))
    }

    return cookies
}
