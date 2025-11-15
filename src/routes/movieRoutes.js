// src/routes/movieRoutes.js
const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController');
const verifyToken = require('../middleware/verifyFirebaseToken');

// public routes
router.get('/', movieController.getAllMovies);
router.get('/:id', movieController.getMovieById);

// protected routes
router.post('/', verifyToken, movieController.createMovie);
router.put('/:id', verifyToken, movieController.updateMovie);
router.delete('/:id', verifyToken, movieController.deleteMovie);

// get user's movies (optional protect)
router.get('/user/:email', verifyToken, movieController.getUserMovies);

module.exports = router;
