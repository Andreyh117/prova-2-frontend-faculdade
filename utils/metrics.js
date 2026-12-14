import { Registry, Counter, Histogram, collectDefaultMetrics } from 'prom-client'

/**
 * Métricas no formato do Prometheus (GET /metrics). O processo só EXPÕE os números;
 * quem busca (pull) e guarda é o Prometheus, quem desenha é o Grafana.
 */
export const register = new Registry()

collectDefaultMetrics({ register })

// Cada requisição HTTP: método, padrão da rota e status (base da taxa por rota e da taxa de erro)
export const httpRequests = new Counter({
    name: 'http_requests_total',
    help: 'Requisições HTTP por método, rota e status',
    labelNames: ['method', 'route', 'status'],
    registers: [register]
})

export const httpDuration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duração das requisições HTTP em segundos',
    labelNames: ['method', 'route', 'status'],
    buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
    registers: [register]
})

// Cache do Redis: acertos e erros, por listagem
export const cacheHits = new Counter({
    name: 'cache_hits_total',
    help: 'Leituras servidas pelo cache do Redis (HIT)',
    labelNames: ['resource'],
    registers: [register]
})

export const cacheMisses = new Counter({
    name: 'cache_misses_total',
    help: 'Leituras que não estavam no cache do Redis (MISS)',
    labelNames: ['resource'],
    registers: [register]
})

// Jobs entregues ao RabbitMQ, por Job ("job_name": o label "job" é reservado do Prometheus)
export const jobsDispatched = new Counter({
    name: 'jobs_dispatched_total',
    help: 'Jobs despachados para as filas do RabbitMQ, por Job',
    labelNames: ['job_name'],
    registers: [register]
})
