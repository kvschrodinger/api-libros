// =============================================
// app.js - API REST de Libros
// Universidad Gerardo Barrios
// =============================================

// 1. Importar Express
// Se requiere el módulo express instalado con npm.
// Se invoca automáticamente al iniciar el servidor.
const express = require('express');

// 2. Crear la aplicación Express
// Genera la instancia principal que manejará rutas y middleware.
const app = express();

// 3. Middleware para parsear JSON
// Permite que el servidor entienda el cuerpo de peticiones en formato JSON.
// Se ejecuta en cada petición que llegue al servidor.
app.use(express.json());

// =============================================
// BASE DE DATOS EN MEMORIA (arreglo de objetos)
// Se inicializa una vez cuando el servidor arranca.
// =============================================
const libros = [
  {
    id: 1,
    nombre: "Cien años de soledad",
    autor: "Gabriel García Márquez",
    anio: 1967,
    sinopsis: "La historia de la familia Buendía a lo largo de siete generaciones en el pueblo ficticio de Macondo."
  },
  {
    id: 2,
    nombre: "El Principito",
    autor: "Antoine de Saint-Exupéry",
    anio: 1943,
    sinopsis: "Un joven príncipe viaja por el universo aprendiendo lecciones sobre la vida, el amor y la amistad."
  },
  {
    id: 3,
    nombre: "1984",
    autor: "George Orwell",
    anio: 1949,
    sinopsis: "Una sociedad distópica controlada por un régimen totalitario que vigila cada aspecto de la vida."
  },
  {
    id: 4,
    nombre: "Don Quijote de la Mancha",
    autor: "Miguel de Cervantes",
    anio: 1605,
    sinopsis: "Las aventuras de un hidalgo que enloquece leyendo libros de caballerías y sale a vivir sus propias aventuras."
  },
  {
    id: 5,
    nombre: "Harry Potter y la piedra filosofal",
    autor: "J.K. Rowling",
    anio: 1997,
    sinopsis: "Un joven huérfano descubre que es un mago y comienza sus estudios en el colegio Hogwarts."
  }
];

// =============================================
// RUTA 1 - Ruta de bienvenida (estática)
// GET /
// Se invoca cuando el usuario accede a la raíz del servidor.
// =============================================
app.get('/', (req, res) => {
  res.json({
    mensaje: "Bienvenido a la API de Libros",
    version: "1.0.0",
    rutas_disponibles: {
      listar_todos: "GET /libros",
      buscar_por_nombre: "GET /libros?nombre=texto",
      obtener_por_id: "GET /libros/:id"
    }
  });
});

// =============================================
// RUTA 2 - Listar todos los libros (estática)
// GET /libros
// También soporta búsqueda por nombre mediante query parameter: ?nombre=
// Se invoca cuando se hace GET a /libros (con o sin parámetro de consulta).
// =============================================
app.get('/libros', (req, res) => {
  // Leer el parámetro de consulta "nombre" de la URL
  // Ejemplo: /libros?nombre=principe
  const { nombre } = req.query;

  // Si se envió el parámetro "nombre", filtrar los libros
  if (nombre) {
    // Búsqueda insensible a mayúsculas/minúsculas
    const resultados = libros.filter(libro =>
      libro.nombre.toLowerCase().includes(nombre.toLowerCase())
    );

    // Si no se encontró ningún libro con ese nombre
    if (resultados.length === 0) {
      return res.status(404).json({
        error: true,
        mensaje: `No se encontraron libros con el nombre: "${nombre}"`
      });
    }

    // Devolver libros encontrados
    return res.status(200).json({
      error: false,
      total: resultados.length,
      libros: resultados
    });
  }

  // Si no hay parámetro, devolver todos los libros
  res.status(200).json({
    error: false,
    total: libros.length,
    libros: libros
  });
});

// =============================================
// RUTA 3 - Obtener un libro por ID (dinámica)
// GET /libros/:id
// ":id" es un parámetro de ruta dinámico.
// Se invoca cuando se hace GET a /libros/1, /libros/2, etc.
// =============================================
app.get('/libros/:id', (req, res) => {
  // Obtener el id de los parámetros de ruta y convertirlo a número
  const id = parseInt(req.params.id);

  // Validar que el id sea un número válido
  if (isNaN(id)) {
    return res.status(400).json({
      error: true,
      mensaje: "El ID debe ser un número válido."
    });
  }

  // Buscar el libro en el arreglo por su id
  const libro = libros.find(l => l.id === id);

  // Si no se encontró el libro, devolver error 404
  if (!libro) {
    return res.status(404).json({
      error: true,
      mensaje: `No se encontró ningún libro con el ID: ${id}`
    });
  }

  // Devolver el libro encontrado
  res.status(200).json({
    error: false,
    libro: libro
  });
});

// =============================================
// MIDDLEWARE DE RUTA NO ENCONTRADA
// Captura cualquier ruta que no esté definida arriba.
// Se invoca cuando el usuario accede a una ruta inexistente.
// =============================================
app.use((req, res) => {
  res.status(404).json({
    error: true,
    mensaje: `La ruta "${req.originalUrl}" no existe en esta API.`
  });
});

// =============================================
// INICIAR EL SERVIDOR
// Escucha en el puerto 3000 (o el que defina Render en producción).
// Se ejecuta una sola vez al arrancar la aplicación.
// =============================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});