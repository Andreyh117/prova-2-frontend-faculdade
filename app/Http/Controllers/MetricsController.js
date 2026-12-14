import { register } from '../../../utils/metrics.js'

// GET /metrics: só o Prometheus (data-network). Pelo Nginx (/api/metrics) devolve 404
export default async function MetricsController(request, response) {
    response.set('Content-Type', register.contentType)
    return response.end(await register.metrics())
}
