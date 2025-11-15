// src/models/Movie.js
const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true },
  genre: { type: [String], default: [] }, // allow multiple genres
  releaseYear: { type: Number },
  director: { type: String },
  cast: { type: String },
  rating: { type: Number, default: 0 },
  duration: { type: Number },
  plotSummary: { type: String },
  posterUrl: { type: String },
  language: { type: String },
  country: { type: String },
  addedBy: { type: String, required: true }, // store user email or uid
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Movie', movieSchema);
