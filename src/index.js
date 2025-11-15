// src/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const movieRoutes = require('./routes/movieRoutes');

const app = express();

// middlewares
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || '*' // PROD: replace '*' with your client domain
}));
app.use(express.json());

// connect DB
connectDB();

// health
app.get('/', (req, res) => res.send('MovieMaster Pro API is running'));

// mount routes (prefix /api/movies)
app.use('/api/movies', movieRoutes);

// global error handler (basic)
app.use((err, req, res, next) => {
  console.error('Global error:', err);
  res.status(500).json({ success: false, message: 'Server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));





//    password : vnyFiQW9xZjfBOLc         ,  
//    user name : movieMasterProDB    
