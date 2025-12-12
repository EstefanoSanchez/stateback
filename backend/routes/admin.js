import express from "express";
import { uploadImages, addProperty } from "../controllers/adminControllers.js";
import { upload } from "../config/multer.js";
import cors from "cors";

const router = express.Router();

// Configuración de CORS para las rutas de admin
const corsOptions = {
  origin: ["https://monstate.onrender.com", "localhost:5173"], // Solo permite solicitudes desde este origen
  methods: ["POST"], // Solo permite métodos POST
  allowedHeaders: ["Content-Type", "Authorization"], // Encabezados permitidos
  credentials: true, // Permite el envío de credenciales (cookies, tokens, etc.)
};

// Aplica CORS a todas las rutas de admin
router.use(cors(corsOptions));

// Ruta para subir imágenes
router.post("/upload", upload.array("images"), uploadImages);

// Ruta para guardar los datos del formulario
router.post("/add", addProperty);

export default router;
