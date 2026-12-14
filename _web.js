import express from 'express'
import app from './bootstrap/app.js'
import router from './routes/router.js'

/** Entrypoint HTTP: unidade de execução = Controller (+ Middleware) */
app()

const web = express()

web.use('/', router)

const port = Number(process.env.NODE_WEB_PORT || 3000)

web.listen(port, () => {
    console.log(`Servidor web (API) rodando na porta ${port}`)
})
