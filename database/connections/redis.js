import { configDotenv } from 'dotenv'
import { createClient } from 'redis'

export default (() => {
    configDotenv({
        quiet: true
    })

    const redisHost = process.env.REDIS_HOST || 'redis_host'
    const redisPort = process.env.REDIS_PORT || '6379'

    const client = createClient({
        url: `redis://${redisHost}:${redisPort}`
    })

    client.on('error', (error) => {
        console.error('Redis:', error.message)
    })

    // Conecta só no primeiro uso; uma conexão por processo
    let connecting = null

    const connect = () => {
        connecting = connecting ?? client.connect().catch((error) => {
            connecting = null
            throw error
        })

        return connecting
    }

    const get = async (key) => {
        await connect()
        return client.get(key)
    }

    // ttlSeconds: a chave expira sozinha (o TTL do cache)
    const set = async (key, value, ttlSeconds) => {
        await connect()
        return client.set(key, value, { expiration: { type: 'EX', value: ttlSeconds } })
    }

    // Apaga todas as chaves que começam com o prefixo (ex.: "cache:users:" apaga todas as páginas)
    const delByPrefix = async (prefix) => {
        await connect()
        const keys = []

        for await (const batch of client.scanIterator({ MATCH: `${prefix}*`, COUNT: 100 })) {
            keys.push(...batch)
        }

        if (keys.length === 0) {
            return 0
        }

        return client.del(keys)
    }

    // Hash (campo → valor): operações atômicas, várias réplicas podem escrever ao mesmo tempo
    const hashSet = async (key, field, value, ttlSeconds) => {
        await connect()
        await client.hSet(key, field, value)
        return client.expire(key, ttlSeconds)
    }

    const hashDelete = async (key, field) => {
        await connect()
        return client.hDel(key, field)
    }

    const hashValues = async (key) => {
        await connect()
        return client.hVals(key)
    }

    return { get, set, delByPrefix, hashSet, hashDelete, hashValues }
})()
