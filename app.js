// =============================================
// app.js - API REST de Libros — CRUD Completo
// Métodos: GET, POST, PUT, PATCH, DELETE
// =============================================

const express = require('express');
const app = express();

// Middleware para parsear JSON en el body de las peticiones
app.use(express.json());

// =============================================
// BASE DE DATOS EN MEMORIA
// =============================================
let libros = [
  { id: 1, nombre: "Cien años de soledad", autor: "Gabriel García Márquez", anio: 1967, sinopsis: "La historia de la familia Buendía a lo largo de siete generaciones en Macondo." },
  { id: 2, nombre: "El Principito", autor: "Antoine de Saint-Exupéry", anio: 1943, sinopsis: "Un joven príncipe viaja por el universo aprendiendo lecciones sobre la vida y el amor." },
  { id: 3, nombre: "1984", autor: "George Orwell", anio: 1949, sinopsis: "Una sociedad distópica controlada por un régimen totalitario que vigila cada aspecto de la vida." },
  { id: 4, nombre: "Don Quijote de la Mancha", autor: "Miguel de Cervantes", anio: 1605, sinopsis: "Las aventuras de un hidalgo que enloquece leyendo libros de caballerías." },
  { id: 5, nombre: "Harry Potter y la piedra filosofal", autor: "J.K. Rowling", anio: 1997, sinopsis: "Un joven huérfano descubre que es un mago y comienza sus estudios en Hogwarts." }
];

// Contador para IDs únicos (siempre mayor al último)
let nextId = 6;

// =============================================
// RUTA DE BIENVENIDA
// GET /
// =============================================
app.get('/', (req, res) => {
  res.json({
    mensaje: "Bienvenido a la API de Libros",
    version: "2.0.0",
    rutas: {
      "GET    /libros":          "Listar todos los libros",
      "GET    /libros?nombre=":  "Buscar libros por nombre",
      "GET    /libros/:id":      "Obtener un libro por ID",
      "POST   /libros":          "Crear un nuevo libro",
      "PUT    /libros/:id":      "Reemplazar un libro completo",
      "PATCH  /libros/:id":      "Actualizar campos específicos",
      "DELETE /libros/:id":      "Eliminar un libro"
    }
  });
});

// =============================================
// GET /libros — Listar todos / Buscar por nombre
// Invocado: GET http://localhost:3000/libros
// Invocado: GET http://localhost:3000/libros?nombre=orwell
// =============================================
app.get('/libros', (req, res) => {
  const { nombre } = req.query;

  if (nombre) {
    const resultados = libros.filter(l =>
      l.nombre.toLowerCase().includes(nombre.toLowerCase())
    );
    if (resultados.length === 0) {
      return res.status(404).json({ error: true, mensaje: `No se encontraron libros con el nombre: "${nombre}"` });
    }
    return res.status(200).json({ error: false, total: resultados.length, libros: resultados });
  }

  res.status(200).json({ error: false, total: libros.length, libros });
});

// =============================================
// GET /libros/:id — Obtener libro por ID
// Invocado: GET http://localhost:3000/libros/1
// =============================================
app.get('/libros/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: true, mensaje: "El ID debe ser un número." });

  const libro = libros.find(l => l.id === id);
  if (!libro) return res.status(404).json({ error: true, mensaje: `No existe un libro con ID: ${id}` });

  res.status(200).json({ error: false, libro });
});

// =============================================
// POST /libros — Crear un nuevo libro
// Invocado: POST http://localhost:3000/libros
// Body JSON requerido: { nombre, autor, anio, sinopsis }
// =============================================
app.post('/libros', (req, res) => {
  const { nombre, autor, anio, sinopsis } = req.body;

  // Validar que todos los campos requeridos estén presentes
  if (!nombre || !autor || !anio || !sinopsis) {
    return res.status(400).json({
      error: true,
      mensaje: "Todos los campos son requeridos: nombre, autor, anio, sinopsis"
    });
  }

  // Validar que anio sea un número
  if (isNaN(Number(anio))) {
    return res.status(400).json({ error: true, mensaje: "El campo 'anio' debe ser un número." });
  }

  // Crear el nuevo objeto libro
  const nuevoLibro = {
    id: nextId++,
    nombre,
    autor,
    anio: Number(anio),
    sinopsis
  };

  libros.push(nuevoLibro);

  // 201 Created = recurso creado exitosamente
  res.status(201).json({ error: false, mensaje: "Libro creado exitosamente.", libro: nuevoLibro });
});

// =============================================
// PUT /libros/:id — Reemplazar un libro completo
// Invocado: PUT http://localhost:3000/libros/1
// Body JSON requerido: { nombre, autor, anio, sinopsis }
// Reemplaza TODOS los campos del libro indicado.
// =============================================
app.put('/libros/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: true, mensaje: "El ID debe ser un número." });

  const index = libros.findIndex(l => l.id === id);
  if (index === -1) return res.status(404).json({ error: true, mensaje: `No existe un libro con ID: ${id}` });

  const { nombre, autor, anio, sinopsis } = req.body;

  // PUT exige que vengan todos los campos
  if (!nombre || !autor || !anio || !sinopsis) {
    return res.status(400).json({
      error: true,
      mensaje: "PUT requiere todos los campos: nombre, autor, anio, sinopsis"
    });
  }

  // Reemplazar el libro manteniendo el mismo ID
  libros[index] = { id, nombre, autor, anio: Number(anio), sinopsis };

  res.status(200).json({ error: false, mensaje: "Libro reemplazado exitosamente.", libro: libros[index] });
});

// =============================================
// PATCH /libros/:id — Actualizar campos específicos
// Invocado: PATCH http://localhost:3000/libros/1
// Body JSON: solo los campos que quieres cambiar
// Ejemplo: { "anio": 1968 }  ← solo actualiza el año
// =============================================
app.patch('/libros/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: true, mensaje: "El ID debe ser un número." });

  const index = libros.findIndex(l => l.id === id);
  if (index === -1) return res.status(404).json({ error: true, mensaje: `No existe un libro con ID: ${id}` });

  // Validar que no se intente cambiar el ID
  if (req.body.id) {
    return res.status(400).json({ error: true, mensaje: "No se permite modificar el ID del libro." });
  }

  // Mezclar los datos existentes con los nuevos (spread operator)
  libros[index] = { ...libros[index], ...req.body };

  res.status(200).json({ error: false, mensaje: "Libro actualizado exitosamente.", libro: libros[index] });
});

// =============================================
// DELETE /libros/:id — Eliminar un libro
// Invocado: DELETE http://localhost:3000/libros/1
// No requiere body.
// =============================================
app.delete('/libros/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: true, mensaje: "El ID debe ser un número." });

  const index = libros.findIndex(l => l.id === id);
  if (index === -1) return res.status(404).json({ error: true, mensaje: `No existe un libro con ID: ${id}` });

  // Guardar referencia al libro antes de eliminarlo (para el mensaje de confirmación)
  const libroEliminado = libros[index];

  // Eliminar el libro del arreglo
  libros.splice(index, 1);

  res.status(200).json({ error: false, mensaje: `Libro "${libroEliminado.nombre}" eliminado correctamente.`, libro: libroEliminado });
});

// =============================================
// MIDDLEWARE — Ruta no encontrada (404 global)
// =============================================
app.use((req, res) => {
  res.status(404).json({ error: true, mensaje: `La ruta "${req.originalUrl}" no existe.` });
});

// =============================================
// INICIAR SERVIDOR
// =============================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});