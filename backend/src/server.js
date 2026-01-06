require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// middleware
app.use(cors());
app.use(express.json());

// env
const PORT = process.env.PORT || 5000;

// ✅ CONNECT DB (no need to pass param manually)
connectDB();

// routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/run', require('./routes/run'));
app.use('/api/submit', require('./routes/submit'));
app.use('/api/submissions', require('./routes/submissions'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/questions', require('./routes/questions'));
app.use('/api/admin/questions', require('./routes/adminQuestions'));
app.use('/api/admin/analytics', require('./routes/adminAnalytics'));

app.use('/api/student', require('./routes/studentProgress'));

app.use('/api/admin', require('./routes/adminStudents'));



// test protected route
app.get('/api/me', require('./middleware/auth')(), (req, res) => {
  res.json({ user: req.user });
});

// start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
