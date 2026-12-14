import redis from '../../database/connections/redis.js'
import { cacheHits, cacheMisses } from '../../utils/metrics.js'

/**
 * Cache-aside no Redis: pergunta ao Redis; se não tem (MISS), executa a consulta, grava com TTL e devolve.
 * isHit diz de onde veio (o Controller transforma em X-Cache: HIT/MISS).
 */
export default {
    async remember(resource, key, ttlSeconds, load) {
        const cached = await redis.get(key)

        if (cached) {
            cacheHits.inc({ resource })
            return { data: JSON.parse(cached), isHit: true }
        }

        const data = await load()
        await redis.set(key, JSON.stringify(data), ttlSeconds)
        cacheMisses.inc({ resource })

        return { data, isHit: false }
    },

    // Invalidação: apaga todas as páginas da listagem afetada
    async forget(prefix) {
        return redis.delByPrefix(prefix)
    }
}
