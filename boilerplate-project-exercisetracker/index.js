const express = require('express');
const app = express();
const cors = require('cors');
const crypto = require('crypto');
require('dotenv').config();

app.use(cors());
app.use(express.static('public'));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html');
});

const users = [];
const exercises = [];

function generateId() {
  return crypto.randomBytes(12).toString('hex');
}

// 1. Create a new user
app.post('/api/users', (req, res) => {
  const { username } = req.body;
  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }

  const newUser = {
    username,
    _id: generateId()
  };
  users.push(newUser);

  return res.json(newUser);
});

// 2. Get all users
app.get('/api/users', (req, res) => {
  return res.json(users);
});

// 3. Add exercises
app.post('/api/users/:_id/exercises', (req, res) => {
  const { _id } = req.params;
  const { description, duration, date } = req.body;

  const user = users.find((u) => u._id === _id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const parsedDate = date ? new Date(date) : new Date();
  const formattedDate =
    parsedDate.toString() === 'Invalid Date'
      ? new Date().toDateString()
      : parsedDate.toDateString();

  const exerciseRecord = {
    userId: _id,
    description: String(description),
    duration: Number(duration),
    dateObj: parsedDate.toString() === 'Invalid Date' ? new Date() : parsedDate,
    date: formattedDate
  };
  exercises.push(exerciseRecord);

  return res.json({
    _id: user._id,
    username: user.username,
    description: exerciseRecord.description,
    duration: exerciseRecord.duration,
    date: exerciseRecord.date
  });
});

// 4. Get user's exercise log
app.get('/api/users/:_id/logs', (req, res) => {
  const { _id } = req.params;
  const { from, to, limit } = req.query;

  const user = users.find((u) => u._id === _id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  let userLogs = exercises.filter((ex) => ex.userId === _id);

  if (from) {
    const fromDate = new Date(from);
    if (fromDate.toString() !== 'Invalid Date') {
      userLogs = userLogs.filter((ex) => ex.dateObj >= fromDate);
    }
  }

  if (to) {
    const toDate = new Date(to);
    if (toDate.toString() !== 'Invalid Date') {
      toDate.setHours(23, 59, 59, 999);
      userLogs = userLogs.filter((ex) => ex.dateObj <= toDate);
    }
  }

  if (limit) {
    const limitNum = parseInt(limit, 10);
    if (!isNaN(limitNum) && limitNum >= 0) {
      userLogs = userLogs.slice(0, limitNum);
    }
  }

  const formattedLogs = userLogs.map((ex) => ({
    description: ex.description,
    duration: ex.duration,
    date: ex.date
  }));

  return res.json({
    username: user.username,
    count: formattedLogs.length,
    _id: user._id,
    log: formattedLogs
  });
});

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port);
});
