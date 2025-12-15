import fs from "node:fs/promises";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import bodyParser from "body-parser";
import express from "express";
import multer from "multer";
import { mkdirSync } from "node:fs";
import cors from "cors";
import connectDB from "./config/dbConfig.js";
import Inmueble from "./models/Inmueble.js";
import { upload } from "./config/multer.js";
import dotenv from "dotenv";
import router from "./routes/admin.js";

dotenv.config();

const app = express();
const API_KEY = process.env.API_KEY; //  clave secreta para handshake entre proxy y backend

// 1. Configuración de CORS (DEBE IR AL PRINCIPIO)
const corsOptions = {
  //1*  acepta requests solo de estos origins
  origin: [
    "https://monstate.onrender.com",
    "https://state-proxy.onrender.com",
    "http://localhost:5174",
    "http://localhost:5173",
    "http://localhost:3000",
  ],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "x-api-key"],
  credentials: true,
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));

// Manejar solicitudes OPTIONS (preflight)
app.options("*", cors(corsOptions));

// 2. Middlewares importantes (ANTES DE LAS RUTAS)
app.use(express.json()); // Reemplaza body-parser
app.use(express.urlencoded({ extended: true }));

// 3. Configuración de archivos estáticos
app.use("/uploads", express.static("public"));
app.use(express.static("public"));

// 4. Rutas
app.use("/admin", router);

// 5. Conexión a la base de datos
connectDB()
  .then(() =>
    console.log("-----Conexión a la base de datos exitosa desde backend!")
  )
  .catch((error) =>
    console.error("Error al conectar la base de datos:", error)
  );

// 7. Rutas protegidas con API Key (admin interno)
// 1* Middleware para verificar la API Key entre proxy y backend
<<<<<<< Updated upstream

=======
>>>>>>> Stashed changes
// const apiKeyMiddleware = (req, res, next) => {
//   const key = req.headers["x-api-key"];
//   if (!key || key !== API_KEY) {
//     return res.status(403).json({ error: "API Key inválida" });
//   }
//   next();
// };

// 5. Rutas de búsqueda (DEBEN USAR CORS)
// 1* info que se envia al proxy-frontend
app.get("/recent-properties", async (req, res) => {
  try {
    const properties = await Inmueble.find().sort({ createdAt: -1 }).limit(8);

    res.json({
      properties: properties.map((property) => ({
        inmueble: property.inmueble,
        precio: property.precio,
        title: property.title,
        id: property.id,
        cuartos: property.cuartos,
        baños: property.baños,
        m_construccion: property.m_construccion,
        m_terreno: property.m_terreno,
        image: property.image,
        location: property.location,
        estado: property.estado,
        accion: property.accion,
        description: property.description,
        exteriores: property.exteriores,
        interiores: property.interiores,
        amenidades: property.amenidades,
        extras: property.extras,
      })),
    });
  } catch (error) {
    console.error("Error in /recent-properties:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.get("/search", async (req, res) => {
  try {
    const { max, search, propiedad } = req.query;

    const query = {};
    const orConditions = [];

    // --- Filtro de búsqueda general (search) ---
    if (search && typeof search === "string") {
      const searchTerm = search.trim().replace(/\s+/g, " ");
      const regex = new RegExp(searchTerm, "i"); // i = case-insensitive

      // Si NO se está filtrando por tipo de propiedad,
      // permitimos que search también matchee en "inmueble"
      if (!propiedad) {
        orConditions.push({ inmueble: regex });
      }

      orConditions.push(
        { title: regex },
        { description: regex },
        { location: regex },
        { cuartos: regex }
      );
    }

    if (orConditions.length > 0) {
      query.$or = orConditions;
    }

    // --- Filtro por tipo de propiedad (propiedad) ---
    if (propiedad && typeof propiedad === "string") {
      // Aquí ya es un filtro EXTACTO, por ejemplo "departamento"
      query.inmueble = propiedad;
    }

    // --- Consulta a Mongo ---
    let dbQuery = Inmueble.find(query);

    // --- Límite de resultados (max) ---
    if (max) {
      const limit = parseInt(max, 10);
      if (!Number.isNaN(limit) && limit > 0) {
        // Ordenamos por _id descendente (últimos creados) y limitamos en la query,
        // no en memoria.
        dbQuery = dbQuery.sort({ _id: -1 }).limit(limit);
      }
    }

    const events = await dbQuery.exec();

    res.json({
      events: events.map((event) => ({
        inmueble: event.inmueble,
        precio: event.precio,
        title: event.title,
        id: event.id, // o event._id si no tienes virtual
        cuartos: event.cuartos,
        baños: event.baños,
        m_construccion: event.m_construccion,
        m_terreno: event.m_terreno,
        image: event.image,
        location: event.location,
        estado: event.estado,
        accion: event.accion,
        description: event.description,
        exteriores: event.exteriores,
        interiores: event.interiores,
        amenidades: event.amenidades,
        extras: event.extras,
      })),
    });
  } catch (error) {
    console.error("Error in /search:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.get("/search/images", async (req, res) => {
  const imagesFileContent = await fs.readFile("./data/images.json");
  const images = JSON.parse(imagesFileContent);

  res.json({ images });
});

app.get("/search/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Inmueble.findOne({ id });

    if (!event) {
      return res
        .status(404)
        .json({ message: `For the id ${id}, no event could be found.` });
    }
    res.json(event);
  } catch (error) {
    console.error("Error in /search/:id:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.listen(process.env.PORT || 4000, () => {
  console.log(`Server now running on port ${process.env.PORT || 4000}`);
});
