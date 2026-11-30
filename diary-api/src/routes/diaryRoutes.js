import express from "express";
import db from "../config/database.js";

const router = express.Router();

// GET: Mengambil semua diary
router.get("/", async (req, res) => {
    try {
        const [diaries] = await db.query(
            "SELECT * FROM diaries ORDER BY created_at DESC"
        );

        res.status(200).json({
            success: true,
            message: "Berhasil mengambil semua diary",
            data: diaries
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Gagal mengambil data diary"
        });
    }
});

// GET: Mengambil diary berdasarkan ID
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [diaries] = await db.query(
            "SELECT * FROM diaries WHERE id = ?",
            [id]
        );

        if (diaries.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Diary tidak ditemukan"
            });
        }

        res.status(200).json({
            success: true,
            data: diaries[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Gagal mengambil diary"
        });
    }
});

// POST: Menambahkan diary
router.post("/", async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                success: false,
                message: "Judul dan isi diary wajib diisi"
            });
        }

        const [result] = await db.query(
            "INSERT INTO diaries (title, content) VALUES (?, ?)",
            [title, content]
        );

        const [newDiary] = await db.query(
            "SELECT * FROM diaries WHERE id = ?",
            [result.insertId]
        );

        res.status(201).json({
            success: true,
            message: "Diary berhasil ditambahkan",
            data: newDiary[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Gagal menambahkan diary"
        });
    }
});

// PUT: Memperbarui diary
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content, liked } = req.body;

        const [existingDiary] = await db.query(
            "SELECT * FROM diaries WHERE id = ?",
            [id]
        );

        if (existingDiary.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Diary tidak ditemukan"
            });
        }

        const updatedTitle = title ?? existingDiary[0].title;
        const updatedContent = content ?? existingDiary[0].content;
        const updatedLiked = liked ?? existingDiary[0].liked;

        await db.query(
            "UPDATE diaries SET title = ?, content = ?, liked = ? WHERE id = ?",
            [updatedTitle, updatedContent, updatedLiked, id]
        );

        const [updatedDiary] = await db.query(
            "SELECT * FROM diaries WHERE id = ?",
            [id]
        );

        res.status(200).json({
            success: true,
            message: "Diary berhasil diperbarui",
            data: updatedDiary[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Gagal memperbarui diary"
        });
    }
});

// DELETE: Menghapus diary
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [existingDiary] = await db.query(
            "SELECT * FROM diaries WHERE id = ?",
            [id]
        );

        if (existingDiary.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Diary tidak ditemukan"
            });
        }

        await db.query(
            "DELETE FROM diaries WHERE id = ?",
            [id]
        );

        res.status(200).json({
            success: true,
            message: "Diary berhasil dihapus"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Gagal menghapus diary"
        });
    }
});

export default router;
