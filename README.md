# Proyecto Final - Aprende Jugando - Flora de Baja California Sur

Aplicación web educativa sobre la flora de Baja California Sur con juegos interactivos.

## Docker Setup

Este proyecto utiliza Docker Compose para orquestar 3 contenedores:
- **nginx**: Servidor web para archivos estáticos
- **app**: Backend Node.js/Express con API REST
- **db**: Base de datos MySQL (puerto 3307)

### Requisitos previos
- Docker instalado
- Docker Compose instalado

### Instrucciones para ejecutar

1. **Construir y levantar los contenedores:**
   ```bash
   docker compose up --build
   ```
   Si el comando anterior no funciona, prueba con:
   ```bash
   docker-compose up --build
   ```

2. **Acceder a la aplicación:**
   - Desde la misma computadora: http://localhost
   - Desde otra computadora en la red: http://192.168.1.67 (Wi-Fi) o http://10.241.148.218 (ZeroTier)
   - La base de datos MySQL está disponible en: localhost:3307, 192.168.1.67:3307 o 10.241.148.218:3307

3. **Detener los contenedores:**
   ```bash
   docker-compose down
   ```

4. **Ver logs de los contenedores:**
   ```bash
   docker-compose logs -f
   ```

### Estructura de archivos Docker
- `docker-compose.yml`: Orquestación de contenedores
- `Dockerfile.nginx`: Configuración del servidor web
- `Dockerfile.app`: Configuración del backend
- `nginx.conf`: Configuración de nginx
- `server.js`: Backend API con Express
- `package.json`: Dependencias del backend
- `init.sql`: Script de inicialización de MySQL

### API Endpoints
- `POST /api/registro` - Registrar usuario
- `POST /api/login` - Iniciar sesión
- `GET /api/usuarios` - Obtener tabla de puntuaciones
- `PUT /api/usuarios/:clave` - Actualizar puntos y niveles
- `GET /api/usuarios/:clave` - Obtener usuario por clave

[Proyecto](index.html)
