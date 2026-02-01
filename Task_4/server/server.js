// TimeTracker Pro Backend Server
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const sqlite3 = require('sqlite3').verbose();
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { RateLimiterMemory } = require('rate-limiter-flexible');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'timetracker-pro-secret-key';

// Rate limiting
const rateLimiter = new RateLimiterMemory({
    keyGenerator: (req) => req.ip,
    points: 100, // Number of requests
    duration: 60, // Per 60 seconds
});

// Middleware
app.use(helmet());
app.use(compression());
app.use(morgan('combined'));
app.use(cors({
    origin: ['chrome-extension://*', 'http://localhost:*'],
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting middleware
app.use(async (req, res, next) => {
    try {
        await rateLimiter.consume(req.ip);
        next();
    } catch (rejRes) {
        res.status(429).json({
            error: 'Too many requests',
            retryAfter: Math.round(rejRes.msBeforeNext / 1000)
        });
    }
});

// Database setup
const db = new sqlite3.Database('./timetracker.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// Initialize database tables
function initializeDatabase() {
    const tables = [
        // Users table
        `CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        
        // Sessions table
        `CREATE TABLE IF NOT EXISTS sessions (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            domain TEXT NOT NULL,
            url TEXT,
            title TEXT,
            category TEXT NOT NULL,
            type TEXT,
            start_time DATETIME NOT NULL,
            end_time DATETIME,
            duration INTEGER,
            activity_level INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )`,
        
        // Daily stats table
        `CREATE TABLE IF NOT EXISTS daily_stats (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            date DATE NOT NULL,
            domain TEXT NOT NULL,
            category TEXT NOT NULL,
            total_time INTEGER NOT NULL,
            visits INTEGER NOT NULL,
            avg_session INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id),
            UNIQUE(user_id, date, domain)
        )`,
        
        // Weekly stats table
        `CREATE TABLE IF NOT EXISTS weekly_stats (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            week_start DATE NOT NULL,
            category TEXT NOT NULL,
            total_time INTEGER NOT NULL,
            visits INTEGER NOT NULL,
            productivity_score INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id),
            UNIQUE(user_id, week_start, category)
        )`,
        
        // User settings table
        `CREATE TABLE IF NOT EXISTS user_settings (
            user_id TEXT PRIMARY KEY,
            tracking_enabled BOOLEAN DEFAULT 1,
            show_notifications BOOLEAN DEFAULT 1,
            productivity_goal INTEGER DEFAULT 28800000,
            break_reminder INTEGER DEFAULT 3600000,
            dark_theme BOOLEAN DEFAULT 1,
            custom_categories TEXT DEFAULT '{}',
            excluded_sites TEXT DEFAULT '[]',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )`
    ];

    tables.forEach(table => {
        db.run(table, (err) => {
            if (err) {
                console.error('Error creating table:', err.message);
            }
        });
    });
}

// Authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid token' });
        }
        req.user = user;
        next();
    });
};

// Routes

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        version: '2.0.0'
    });
});

// User registration
app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ error: 'Username, email, and password are required' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }

        const userId = uuidv4();
        const passwordHash = await bcrypt.hash(password, 10);

        db.run(
            'INSERT INTO users (id, username, email, password_hash) VALUES (?, ?, ?, ?)',
            [userId, username, email, passwordHash],
            function(err) {
                if (err) {
                    if (err.message.includes('UNIQUE constraint failed')) {
                        return res.status(409).json({ error: 'Username or email already exists' });
                    }
                    return res.status(500).json({ error: 'Failed to create user' });
                }

                // Create default settings
                db.run(
                    'INSERT INTO user_settings (user_id) VALUES (?)',
                    [userId],
                    (err) => {
                        if (err) {
                            console.error('Error creating user settings:', err.message);
                        }
                    }
                );

                const token = jwt.sign({ userId, username }, JWT_SECRET, { expiresIn: '30d' });
                res.status(201).json({
                    message: 'User created successfully',
                    token,
                    user: { id: userId, username, email }
                });
            }
        );
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// User login
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        db.get(
            'SELECT * FROM users WHERE username = ? OR email = ?',
            [username, username],
            async (err, user) => {
                if (err) {
                    return res.status(500).json({ error: 'Database error' });
                }

                if (!user) {
                    return res.status(401).json({ error: 'Invalid credentials' });
                }

                const validPassword = await bcrypt.compare(password, user.password_hash);
                if (!validPassword) {
                    return res.status(401).json({ error: 'Invalid credentials' });
                }

                const token = jwt.sign(
                    { userId: user.id, username: user.username },
                    JWT_SECRET,
                    { expiresIn: '30d' }
                );

                res.json({
                    message: 'Login successful',
                    token,
                    user: {
                        id: user.id,
                        username: user.username,
                        email: user.email
                    }
                });
            }
        );
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Save tracking session
app.post('/api/sessions', authenticateToken, (req, res) => {
    try {
        const { domain, url, title, category, type, startTime, endTime, duration, activityLevel } = req.body;
        const sessionId = uuidv4();

        db.run(
            `INSERT INTO sessions (id, user_id, domain, url, title, category, type, start_time, end_time, duration, activity_level)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [sessionId, req.user.userId, domain, url, title, category, type, startTime, endTime, duration, activityLevel],
            function(err) {
                if (err) {
                    console.error('Error saving session:', err.message);
                    return res.status(500).json({ error: 'Failed to save session' });
                }

                // Update daily stats
                updateDailyStats(req.user.userId, domain, category, duration);

                res.status(201).json({
                    message: 'Session saved successfully',
                    sessionId
                });
            }
        );
    } catch (error) {
        console.error('Session save error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get user analytics
app.get('/api/analytics', authenticateToken, (req, res) => {
    try {
        const { period = 'today', category } = req.query;
        let dateFilter = '';
        let params = [req.user.userId];

        switch (period) {
            case 'today':
                dateFilter = "AND date(start_time) = date('now')";
                break;
            case 'week':
                dateFilter = "AND date(start_time) >= date('now', '-7 days')";
                break;
            case 'month':
                dateFilter = "AND date(start_time) >= date('now', '-30 days')";
                break;
        }

        if (category) {
            dateFilter += ' AND category = ?';
            params.push(category);
        }

        const query = `
            SELECT 
                domain,
                category,
                type,
                SUM(duration) as total_time,
                COUNT(*) as visits,
                AVG(duration) as avg_session,
                MAX(start_time) as last_visit
            FROM sessions 
            WHERE user_id = ? ${dateFilter}
            GROUP BY domain, category
            ORDER BY total_time DESC
        `;

        db.all(query, params, (err, rows) => {
            if (err) {
                console.error('Analytics query error:', err.message);
                return res.status(500).json({ error: 'Failed to fetch analytics' });
            }

            // Calculate summary stats
            const totalTime = rows.reduce((sum, row) => sum + row.total_time, 0);
            const categoryTimes = rows.reduce((acc, row) => {
                acc[row.category] = (acc[row.category] || 0) + row.total_time;
                return acc;
            }, {});

            const productiveTime = (categoryTimes['highly-productive'] || 0) + (categoryTimes['productive'] || 0);
            const productivityScore = totalTime > 0 ? Math.round((productiveTime / totalTime) * 100) : 0;

            res.json({
                summary: {
                    totalTime,
                    productivityScore,
                    sitesVisited: rows.length,
                    categoryBreakdown: categoryTimes
                },
                sites: rows
            });
        });
    } catch (error) {
        console.error('Analytics error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get user settings
app.get('/api/settings', authenticateToken, (req, res) => {
    db.get(
        'SELECT * FROM user_settings WHERE user_id = ?',
        [req.user.userId],
        (err, settings) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch settings' });
            }

            if (!settings) {
                // Create default settings
                const defaultSettings = {
                    tracking_enabled: true,
                    show_notifications: true,
                    productivity_goal: 28800000, // 8 hours
                    break_reminder: 3600000, // 1 hour
                    dark_theme: true,
                    custom_categories: '{}',
                    excluded_sites: '[]'
                };

                db.run(
                    `INSERT INTO user_settings (user_id, tracking_enabled, show_notifications, productivity_goal, break_reminder, dark_theme, custom_categories, excluded_sites)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                    [req.user.userId, ...Object.values(defaultSettings)],
                    function(err) {
                        if (err) {
                            return res.status(500).json({ error: 'Failed to create settings' });
                        }
                        res.json(defaultSettings);
                    }
                );
            } else {
                res.json({
                    tracking_enabled: Boolean(settings.tracking_enabled),
                    show_notifications: Boolean(settings.show_notifications),
                    productivity_goal: settings.productivity_goal,
                    break_reminder: settings.break_reminder,
                    dark_theme: Boolean(settings.dark_theme),
                    custom_categories: JSON.parse(settings.custom_categories || '{}'),
                    excluded_sites: JSON.parse(settings.excluded_sites || '[]')
                });
            }
        }
    );
});

// Update user settings
app.put('/api/settings', authenticateToken, (req, res) => {
    try {
        const {
            tracking_enabled,
            show_notifications,
            productivity_goal,
            break_reminder,
            dark_theme,
            custom_categories,
            excluded_sites
        } = req.body;

        db.run(
            `UPDATE user_settings SET 
             tracking_enabled = ?, show_notifications = ?, productivity_goal = ?, 
             break_reminder = ?, dark_theme = ?, custom_categories = ?, 
             excluded_sites = ?, updated_at = CURRENT_TIMESTAMP
             WHERE user_id = ?`,
            [
                tracking_enabled ? 1 : 0,
                show_notifications ? 1 : 0,
                productivity_goal,
                break_reminder,
                dark_theme ? 1 : 0,
                JSON.stringify(custom_categories || {}),
                JSON.stringify(excluded_sites || []),
                req.user.userId
            ],
            function(err) {
                if (err) {
                    console.error('Settings update error:', err.message);
                    return res.status(500).json({ error: 'Failed to update settings' });
                }

                res.json({ message: 'Settings updated successfully' });
            }
        );
    } catch (error) {
        console.error('Settings update error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Helper function to update daily stats
function updateDailyStats(userId, domain, category, duration) {
    const today = new Date().toISOString().split('T')[0];
    const statsId = uuidv4();

    db.run(
        `INSERT OR REPLACE INTO daily_stats (id, user_id, date, domain, category, total_time, visits, avg_session)
         VALUES (?, ?, ?, ?, ?, 
                 COALESCE((SELECT total_time FROM daily_stats WHERE user_id = ? AND date = ? AND domain = ?), 0) + ?,
                 COALESCE((SELECT visits FROM daily_stats WHERE user_id = ? AND date = ? AND domain = ?), 0) + 1,
                 (COALESCE((SELECT total_time FROM daily_stats WHERE user_id = ? AND date = ? AND domain = ?), 0) + ?) / 
                 (COALESCE((SELECT visits FROM daily_stats WHERE user_id = ? AND date = ? AND domain = ?), 0) + 1))`,
        [statsId, userId, today, domain, category, userId, today, domain, duration, userId, today, domain, userId, today, domain, duration, userId, today, domain],
        (err) => {
            if (err) {
                console.error('Error updating daily stats:', err.message);
            }
        }
    );
}

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`TimeTracker Pro Server running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down server...');
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        } else {
            console.log('Database connection closed');
        }
        process.exit(0);
    });
});