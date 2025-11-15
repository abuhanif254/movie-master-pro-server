// src/controllers/movieController.js
const Movie = require('../models/Movie');

// GET /api/movies  -- list with optional filters (genre, rating range, search, recent, top-rated)
exports.getAllMovies = async (req, res) => {
  try {
    const { genres, minRating, maxRating, search, sortBy } = req.query;
    const filter = {};

    if (genres) {
      // expect genres as comma separated string: "Action,Drama"
      filter.genre = { $in: genres.split(',') };
    }
    if (minRating || maxRating) {
      filter.rating = {};
      if (minRating) filter.rating.$gte = Number(minRating);
      if (maxRating) filter.rating.$lte = Number(maxRating);
    }
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    let query = Movie.find(filter);

    if (sortBy === 'rating') query = query.sort({ rating: -1 });
    else if (sortBy === 'recent') query = query.sort({ createdAt: -1 });
    else query = query.sort({ title: 1 });

    const movies = await query.limit(100).exec();
    res.json({ success: true, data: movies });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/movies/:id
exports.getMovieById = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ success: false, message: 'Movie not found' });
    res.json({ success: true, data: movie });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/movies  (protected)
exports.createMovie = async (req, res) => {
  try {
    const payload = req.body;
    // ensure addedBy is same as authenticated user
    payload.addedBy = req.user.email || req.user.uid;
    const movie = new Movie(payload);
    await movie.save();
    res.status(201).json({ success: true, data: movie });
  } catch (err) {
    console.error(err);
    res.status(400).json({ success: false, message: 'Invalid data', error: err.message });
  }
};

// PUT /api/movies/:id  (protected + owner only)
exports.updateMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ success: false, message: 'Movie not found' });

    // owner check: addedBy (email/uid) must match req.user.email or req.user.uid
    const requester = req.user.email || req.user.uid;
    if (movie.addedBy !== requester) {
      return res.status(403).json({ success: false, message: "Forbidden: you are not the owner" });
    }

    const updates = req.body;
    // don't allow changing addedBy
    delete updates.addedBy;

    Object.assign(movie, updates);
    await movie.save();
    res.json({ success: true, data: movie });
  } catch (err) {
    console.error(err);
    res.status(400).json({ success: false, message: 'Update failed', error: err.message });
  }
};

// DELETE /api/movies/:id  (protected + owner only)
exports.deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ success: false, message: 'Movie not found' });

    const requester = req.user.email || req.user.uid;
    if (movie.addedBy !== requester) {
      return res.status(403).json({ success: false, message: "Forbidden: you are not the owner" });
    }

    await movie.remove();
    res.json({ success: true, message: 'Movie deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Delete failed' });
  }
};

// GET /api/movies/user/:email  -- user's collection (protected OR public)
exports.getUserMovies = async (req, res) => {
  try {
    const emailParam = req.params.email;
    // if protected route, ensure req.user.email === emailParam OR allow admin
    if (req.user && (req.user.email !== emailParam)) {
      // optional: you might still allow if public. For safety, restrict:
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const movies = await Movie.find({ addedBy: emailParam }).sort({ createdAt: -1 });
    res.json({ success: true, data: movies });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
