
const express = require('express');
const app = express();

require('dotenv').config();

app.use(express.json());

// Server Health Check
app.get('/test', (req, res) => {
    res.send('Server started successfully');
});

// Import route files
const authRouter = require('./routes/auth');
const staffRouter = require('./routes/staff');

// Use routes
app.use('/auth', authRouter);
app.use('/staff', staffRouter);

// Start server
const PORT = process.env.PORT || 4444;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
console.log("Auth Router:", typeof authRouter);
console.log("Staff Router:", typeof staffRouter);