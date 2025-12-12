import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectDB = async () => {
  try {
    // Define la URI local directamente aquí
    const localURI = process.env.MONGO_URI;

    const conn = await mongoose.connect(localURI, {});

    console.log(
      `Base de datos online! MongoDB conectado: ${conn.connection.host}`
    );
  } catch (error) {
    console.error(`Error al conectar con MongoDB: ${error.message}`);
    process.exit(1); // Detiene el servidor en caso de error
  }
};

export default connectDB;
