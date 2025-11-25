const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Initialize database
const dbPath = path.join(__dirname, 'calendar.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database schema
function initializeDatabase() {
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      all_day INTEGER DEFAULT 0,
      color TEXT DEFAULT '#4285f4',
      location TEXT,
      notifications TEXT,
      recurrence TEXT DEFAULT 'none',
      availability TEXT DEFAULT 'busy',
      visibility TEXT DEFAULT 'default',
      calendar_name TEXT DEFAULT 'Muskan',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) {
        console.error('Error creating events table:', err);
      } else {
        // Check and add missing columns if they don't exist (for existing databases)
        db.all("PRAGMA table_info(events)", (err, columns) => {
          if (err) {
            console.error('Error checking table info:', err);
            return;
          }
          
          const columnNames = columns.map(col => col.name);
          
          // Add missing columns
          if (!columnNames.includes('notifications')) {
            db.run(`ALTER TABLE events ADD COLUMN notifications TEXT`, (err) => {
              if (err) console.error('Error adding notifications column:', err);
              else console.log('Added notifications column');
            });
          }
          if (!columnNames.includes('recurrence')) {
            db.run(`ALTER TABLE events ADD COLUMN recurrence TEXT DEFAULT 'none'`, (err) => {
              if (err) console.error('Error adding recurrence column:', err);
              else console.log('Added recurrence column');
            });
          }
          if (!columnNames.includes('availability')) {
            db.run(`ALTER TABLE events ADD COLUMN availability TEXT DEFAULT 'busy'`, (err) => {
              if (err) console.error('Error adding availability column:', err);
              else console.log('Added availability column');
            });
          }
          if (!columnNames.includes('visibility')) {
            db.run(`ALTER TABLE events ADD COLUMN visibility TEXT DEFAULT 'default'`, (err) => {
              if (err) console.error('Error adding visibility column:', err);
              else console.log('Added visibility column');
            });
          }
          if (!columnNames.includes('calendar_name')) {
            db.run(`ALTER TABLE events ADD COLUMN calendar_name TEXT DEFAULT 'Muskan'`, (err) => {
              if (err) console.error('Error adding calendar_name column:', err);
              else console.log('Added calendar_name column');
            });
          }
        });
      }
    });

    db.run(`CREATE TABLE IF NOT EXISTS recurring_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL,
      recurrence_type TEXT NOT NULL,
      recurrence_end TEXT,
      recurrence_count INTEGER,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    )`);
  });
}

// GET all events
app.get('/api/events', (req, res) => {
  const { start_date, end_date } = req.query;
  
  let query = 'SELECT * FROM events WHERE 1=1';
  const params = [];

  if (start_date && end_date) {
    query += ' AND (start_time >= ? OR end_time >= ?) AND (start_time <= ? OR end_time <= ?)';
    params.push(start_date, start_date, end_date, end_date);
  }

  query += ' ORDER BY start_time ASC';

  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// GET single event
app.get('/api/events/:id', (req, res) => {
  const { id } = req.params;
  
  db.get('SELECT * FROM events WHERE id = ?', [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }
    res.json(row);
  });
});

// CREATE event
app.post('/api/events', (req, res) => {
  const { title, description, start_time, end_time, all_day, color, location, notifications, recurrence, availability, visibility, calendarName } = req.body;

  if (!title || !start_time || !end_time) {
    res.status(400).json({ error: 'Title, start_time, and end_time are required' });
    return;
  }

  const query = `INSERT INTO events (title, description, start_time, end_time, all_day, color, location, notifications, recurrence, availability, visibility, calendar_name)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  console.log('Backend: Creating event with recurrence:', recurrence); // Debug log
  
  db.run(query, [
    title, 
    description || null, 
    start_time, 
    end_time, 
    all_day ? 1 : 0, 
    color || '#4285f4', 
    location || null,
    notifications ? JSON.stringify(notifications) : null,
    recurrence || 'none',
    availability || 'busy',
    visibility || 'default',
    calendarName || 'Muskan'
  ], function(err) {
    if (err) {
      console.error('Error inserting event:', err);
      res.status(500).json({ error: err.message });
      return;
    }
    
    db.get('SELECT * FROM events WHERE id = ?', [this.lastID], (err, row) => {
      if (err) {
        console.error('Error fetching created event:', err);
        res.status(500).json({ error: err.message });
        return;
      }
      console.log('Backend: Event created, recurrence in DB:', row.recurrence); // Debug log
      res.status(201).json(row);
    });
  });
});

// UPDATE event
app.put('/api/events/:id', (req, res) => {
  const { id } = req.params;
  const { title, description, start_time, end_time, all_day, color, location, notifications, recurrence, availability, visibility, calendarName } = req.body;

  if (!title || !start_time || !end_time) {
    res.status(400).json({ error: 'Title, start_time, and end_time are required' });
    return;
  }

  const query = `UPDATE events 
                 SET title = ?, description = ?, start_time = ?, end_time = ?, 
                     all_day = ?, color = ?, location = ?, notifications = ?, recurrence = ?, 
                     availability = ?, visibility = ?, calendar_name = ?, updated_at = CURRENT_TIMESTAMP
                 WHERE id = ?`;

  db.run(query, [
    title, 
    description || null, 
    start_time, 
    end_time, 
    all_day ? 1 : 0, 
    color || '#4285f4', 
    location || null,
    notifications ? JSON.stringify(notifications) : null,
    recurrence || 'none',
    availability || 'busy',
    visibility || 'default',
    calendarName || 'Muskan',
    id
  ], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    if (this.changes === 0) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    db.get('SELECT * FROM events WHERE id = ?', [id], (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(row);
    });
  });
});

// DELETE event
app.delete('/api/events/:id', (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM events WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    if (this.changes === 0) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    res.json({ message: 'Event deleted successfully' });
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Google Calendar Clone API',
    status: 'running',
    endpoints: {
      events: '/api/events',
      health: '/api/health'
    },
    documentation: 'This is the backend API. Access the frontend at http://localhost:3000'
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Database connection closed');
    process.exit(0);
  });
});
