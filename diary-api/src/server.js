import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./config/database.js";
import diaryRoutes from "./routes/diaryRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Health check API dan database
app.get("/health", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.status(200).json({
            success: true,
            message: "API dan database berhasil terhubung",
            database: process.env.DB_NAME
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Database gagal terhubung",
            error: error.message
        });
    }
});

// Root endpoint
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Diary App API is running"
    });
});

// Menghubungkan endpoint CRUD Diary
app.use("/api/diaries", diaryRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server berjalan pada port ${PORT}`);
});
