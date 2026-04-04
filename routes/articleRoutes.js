const express = require('express');
const router = express.Router();
const { createArticle, getLatestArticle, getArticles, updateArticle, getArticleById, deleteArticle } = require('../controllers/articleController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createArticle);
router.get('/', protect, getArticles);
router.get('/latest', protect, getLatestArticle);
router.get('/:id', protect, getArticleById);
router.put('/:id', protect, updateArticle);
router.delete('/:id', protect, deleteArticle);

module.exports = router;
