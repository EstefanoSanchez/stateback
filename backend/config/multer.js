import multer from "multer";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import dotenv from "dotenv";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import sharp from "sharp"; // Importar Sharp para la compresión de imágenes

dotenv.config();

// Configurar el cliente de S3
const s3 = new S3Client({
  region: process.env.BUCKET_REGION,
  credentials: {
    accessKeyId: process.env.ACCESS_KEY,
    secretAccessKey: process.env.SECRET_ACCESS_KEY,
  },
});

// Filtro para aceptar solo imágenes
const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error("Solo se permiten archivos de imagen (JPEG, PNG, GIF)"),
      false
    );
  }
};

// Configuración de Multer para almacenar archivos en memoria
const storage = multer.memoryStorage();
const upload = multer({ storage, fileFilter });

// Función para subir archivos a S3 con compresión
const uploadToS3 = async (file) => {
  const fileExtension = path.extname(file.originalname);
  const fileName = `images/${uuidv4()}.jpeg`; // Usamos .jpeg directamente

  try {
    // Intento 1: compresión base
    let compressedBuffer = await sharp(file.buffer)
      .resize({ width: 1200 })
      .toFormat("jpeg")
      .jpeg({ quality: 75 })
      .toBuffer();

    // Intento 2: si sigue siendo muy grande
    if (compressedBuffer.length > 500 * 1024) {
      compressedBuffer = await sharp(file.buffer)
        .resize({ width: 1200 })
        .toFormat("jpeg")
        .jpeg({ quality: 65 })
        .toBuffer();
    }

    const params = {
      Bucket: process.env.BUCKET_NAME,
      Key: fileName,
      Body: compressedBuffer,
      ContentType: "image/jpeg",
    };

    const command = new PutObjectCommand(params);
    await s3.send(command);

    return `https://${process.env.BUCKET_NAME}.s3.${process.env.BUCKET_REGION}.amazonaws.com/${fileName}`;
  } catch (error) {
    console.error("Error al subir archivo a S3:", error);
    throw new Error("Error al subir imagen");
  }
};

export { upload, uploadToS3 };
