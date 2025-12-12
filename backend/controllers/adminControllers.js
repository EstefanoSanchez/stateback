import fs from "node:fs/promises";
import path from "path";
import Inmueble from "../models/Inmueble.js";
import { v4 as uuidv4 } from "uuid";
import { uploadToS3 } from "../config/multer.js";

export const uploadImages = async (req, res) => {
  try {
    console.log("Archivos recibidos:", req.files);
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No se subieron imágenes" });
    }

    // Subir cada archivo a S3 y obtener la URL
    const imageUrls = await Promise.all(
      req.files.map((file) => uploadToS3(file))
    );
    console.log("URLs obtenidas:", imageUrls);
    res.json({ imageUrls });
  } catch (error) {
    console.error("Error al subir las imágenes a S3:", error);
    res.status(500).json({
      message: "Error al subir las imágenes",
      error: error.message,
    });
  }
};

export const addProperty = async (req, res) => {
  const { password, data } = req.body;

  // Verificar la contraseña
  if (password !== "123456") {
    return res.status(401).json({ message: "Clave incorrecta" });
  }

  try {
    // Verificar si ya se enviaron las URLs de las imágenes
    if (!data.image || data.image.length === 0) {
      return res.status(400).json({ message: "No se proporcionaron imágenes" });
    }

    // Crear un nuevo inmueble con los datos recibidos
    const nuevoInmueble = new Inmueble({
      inmueble: data.inmueble,
      precio: data.precio,
      id: uuidv4(),
      title: data.title,
      cuartos: data.cuartos,
      baños: data.baños,
      m_construccion: data.m_construccion,
      m_terreno: data.m_terreno,
      description: data.description,
      location: data.location,
      image: data.image, // Usar las URLs de las imágenes proporcionadas
      estado: data.estado,
      accion: data.accion,
      todas: data.todas,
      exteriores: Array.isArray(data.exteriores)
        ? data.exteriores
        : [data.exteriores],
      interiores: Array.isArray(data.interiores)
        ? data.interiores
        : [data.interiores],
      amenidades: Array.isArray(data.amenidades)
        ? data.amenidades
        : [data.amenidades],
      extras: Array.isArray(data.extras) ? data.extras : [data.extras],
    });

    // Guardar el inmueble en la base de datos
    await nuevoInmueble.save();

    res.json({
      message: "Inmueble agregado correctamente",
      inmueble: nuevoInmueble,
    });
  } catch (error) {
    console.error("Error al guardar el inmueble:", error);
    res.status(500).json({
      message: "Error al guardar el inmueble",
      error: error.message,
    });
  }
};
