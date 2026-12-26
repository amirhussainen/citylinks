import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRouter from './routes/auth'
import trashBinsRouter from './routes/trashBins'
import locationsRouter from './routes/locations'
import usersRouter from './routes/users'

dotenv.config()

const app = express()

// Configure CORS with proper options
app.use(cors({
  origin: (_origin, callback) => callback(null, true),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Content-Type', 'Authorization'],
  preflightContinue: false,
  optionsSuccessStatus: 204
}))

app.use(express.json())

app.get('/', (_req, res) => {
  res.json({ status: 'ok', service: 'municipality-backend' })
})

app.use('/auth', authRouter)
app.use('/trash-bins', trashBinsRouter)
app.use('/trash', trashBinsRouter)
app.use('/locations', locationsRouter)
app.use('/users', usersRouter)

const PORT = Number(process.env.PORT) || 4000

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend server listening on port ${PORT}`)
})




