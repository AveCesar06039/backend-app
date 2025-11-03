// Cargar variables de entorno
require('dotenv').config()
const express = require('express')
const path = require('path')
const { connectDB } = require('./src/config/db')

// Importar modelos
require('./src/models/index')

const app = express()

// ✅ Puerto dinámico (Railway asigna uno automáticamente)
const PORT = process.env.PORT || 3001

app.use(express.json())
app.use(express.static('public'))

async function startServer () {
  try {
    await connectDB()
    console.log('✅ Base de datos conectada')

    // Importar rutas
    const authRoutes = require('./src/routes/auth.routes')
    const { obtenerServicios, crearServicio, actualizarServicio, eliminarServicio } = require('./src/controllers/service.controller')
    const { verificarToken, adminOSuperadmin } = require('./src/middlewares/auth.middleware')

    // Rutas principales (Front)
    app.get('/', (req, res) => {
      res.sendFile(path.join(__dirname, 'public', 'index.html'))
    })

    app.get('/login', (req, res) => {
      res.sendFile(path.join(__dirname, 'public', 'login.html'))
    })

    app.get('/registro', (req, res) => {
      res.sendFile(path.join(__dirname, 'public', 'registro.html'))
    })

    app.get('/dashboard', (req, res) => {
      res.sendFile(path.join(__dirname, 'public', 'dashboard.html'))
    })

    // Ruta de prueba
    app.get('/api/saludo', (req, res) => {
      res.json({
        mensaje: '¡Hola desde el servidor Node.js en Railway! 🚄',
        fecha: new Date().toLocaleString()
      })
    })

    // Rutas API
    app.use('/api/auth', authRoutes)
    app.get('/api/services/publicos', obtenerServicios)
    app.get('/api/services', verificarToken, obtenerServicios)
    app.post('/api/services', verificarToken, adminOSuperadmin, crearServicio)
    app.put('/api/services/:id', verificarToken, adminOSuperadmin, actualizarServicio)
    app.delete('/api/services/:id', verificarToken, adminOSuperadmin, eliminarServicio)

    // Servicio por ID (público)
    app.get('/api/services/:id', async (req, res) => {
      try {
        const Service = require('./src/models/Service')
        const User = require('./src/models/User')
        const id = parseInt(req.params.id)

        const servicio = await Service.findByPk(id, {
          include: [{
            model: User,
            as: 'usuario',
            attributes: ['id', 'nombre', 'rol']
          }]
        })

        res.json({
          error: false,
          mensaje: 'Servicio encontrado',
          datos: servicio
        })
      } catch (error) {
        res.status(500).json({
          error: true,
          mensaje: 'Error al buscar servicio',
          detalles: error.message
        })
      }
    })

    // Iniciar servidor
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en el puerto ${PORT}`)
    })
  } catch (error) {
    console.error('❌ Error al iniciar servidor:', error)
  }
}

startServer()
