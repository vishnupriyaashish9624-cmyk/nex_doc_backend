const pool = require('../config/db');

const createArticle = async (req, res) => {
    try {
        const { title, content, cover_image, category, tags, is_public, attachments } = req.body;
        if (!title) {
            return res.status(400).json({ success: false, message: 'Article title is required.' });
        }

        const author_id = req.user.id; // Protected by authMiddleware

        const newArticle = await pool.query(
            "INSERT INTO articles (title, content, cover_image, category, tags, is_public, author_id, attachments) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *",
            [title, content, cover_image, category, tags, is_public, author_id, JSON.stringify(attachments || [])]
        );

        res.status(201).json({ success: true, article: newArticle.rows[0] });
    } catch (err) {
        console.error('Error saving article:', err.message);
        res.status(500).json({ success: false, message: 'Server Error.' });
    }
};

const getLatestArticle = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role;

        let query = "SELECT * FROM articles WHERE is_deleted = false";
        let params = [];

        if (userRole !== 'admin') {
            query += " AND author_id = $1";
            params.push(userId);
        }

        query += " ORDER BY created_at DESC LIMIT 1";

        const result = await pool.query(query, params);
        res.json({ success: true, article: result.rows[0] });
    } catch (err) {
        console.error('Error fetching article:', err.message);
        res.status(500).json({ success: false, message: 'Server Error.' });
    }
};

const getArticles = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role?.toLowerCase();

        console.log(`[AUTH-TRACE] Fetching articles for user:${userId} role:${userRole}`);

        let query = "SELECT * FROM articles WHERE is_deleted = false";
        let params = [];

        if (userRole !== 'admin') {
            query += " AND author_id = $1";
            params.push(userId);
            console.log(`[AUTH-TRACE] Applying user isolation: author_id=${userId}`);
        } else {
            console.log(`[AUTH-TRACE] Admin bypass: returning all archival records`);
        }

        query += " ORDER BY created_at DESC";

        const result = await pool.query(query, params);
        console.log(`[AUTH-TRACE] Query result: ${result.rows.length} records found`);
        res.json({ success: true, articles: result.rows });
    } catch (err) {
        console.error('Error fetching articles:', err.message);
        res.status(500).json({ success: false, message: 'Server Error.' });
    }
};


const updateArticle = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role;
        const { title, content, cover_image, category, tags, is_public, attachments } = req.body;

        // Check ownership if not admin
        let ownershipCheck;
        if (userRole === 'admin') {
            ownershipCheck = await pool.query("SELECT * FROM articles WHERE id = $1", [id]);
        } else {
            ownershipCheck = await pool.query("SELECT * FROM articles WHERE id = $1 AND author_id = $2", [id, userId]);
        }

        if (ownershipCheck.rows.length === 0) {
            return res.status(403).json({ success: false, message: 'Access denied. You do not own this manuscript.' });
        }

        const updatedArticle = await pool.query(
            "UPDATE articles SET title = $1, content = $2, cover_image = $3, category = $4, tags = $5, is_public = $6, attachments = $7 WHERE id = $8 RETURNING *",
            [title, content, cover_image, category, tags, is_public, JSON.stringify(attachments || []), id]
        );

        res.json({ success: true, article: updatedArticle.rows[0] });
    } catch (err) {
        console.error('Error updating article:', err.message);
        res.status(500).json({ success: false, message: 'Server Error.' });
    }
};

const getArticleById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role;

        let result;
        if (userRole === 'admin') {
            result = await pool.query("SELECT * FROM articles WHERE id = $1 AND is_deleted = false", [id]);
        } else {
            result = await pool.query("SELECT * FROM articles WHERE id = $1 AND author_id = $2 AND is_deleted = false", [id, userId]);
        }

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Article not found or access denied.' });
        }

        res.json({ success: true, article: result.rows[0] });
    } catch (err) {
        console.error('Error fetching article:', err.message);
        res.status(500).json({ success: false, message: 'Server Error.' });
    }
};

const deleteArticle = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role;

        let result;
        if (userRole === 'admin') {
            result = await pool.query("UPDATE articles SET is_deleted = true WHERE id = $1 RETURNING *", [id]);
        } else {
            result = await pool.query("UPDATE articles SET is_deleted = true WHERE id = $1 AND author_id = $2 RETURNING *", [id, userId]);
        }

        if (result.rows.length === 0) {
            return res.status(403).json({ success: false, message: 'Access denied or article not found.' });
        }

        res.json({ success: true, message: 'Article deleted successfully.' });
    } catch (err) {
        console.error('Error deleting article:', err.message);
        res.status(500).json({ success: false, message: 'Server Error.' });
    }
};


module.exports = { createArticle, getLatestArticle, getArticles, updateArticle, getArticleById, deleteArticle };
