const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(express.static('public'));
app.use(express.json());
app.use(cors());

// Kapcsolódás a XAMPP MySQL-hez fix adatokkal (golyóálló verzió)
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'noteify_db'
});

db.connect(err => {
    if (err) {
        console.error('❌ ADATBÁZIS HIBA VAN:');
        console.error(err);
        process.exit(1);
    }
    console.log('✅ Sikeresen összekapcsolódva a MySQL adatbázissal!');
});

// 1. VÉGPONT: Jegyzetek lekérése (GET)
app.get('/api/notes', (req, res) => {
    db.query('SELECT * FROM notes ORDER BY created DESC', (err, results) => {
        if (err) return res.status(500).json({ error: 'Adatbázis hiba történt.' });
        res.status(200).json(results);
    });
});

// 2. VÉGPONT: Új jegyzet hozzáadása + Validáció (POST)
app.post('/api/notes', (req, res) => {
    const { title, content } = req.body;

    if (!title || title.trim() === '' || !content || content.trim() === '') {
        return res.status(400).json({ error: 'A cím és a tartalom kitöltése kötelező!' });
    }

    db.query('INSERT INTO notes (title, content) VALUES (?, ?)', [title, content], (err, result) => {
        if (err) return res.status(500).json({ error: 'Adatbázis hiba történt a mentéskor.' });
        res.status(201).json({ message: 'Jegyzet sikeresen elmentve!', id: result.insertId });
    });
});

// 3. VÉGPONT: Jegyzet törlése (DELETE)
app.delete('/api/notes/:id', (req, res) => {
    const { id } = req.params;

    db.query('DELETE FROM notes WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Adatbázis hiba történt a törléskor.' });
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Nem található ilyen jegyzet.' });
        res.status(200).json({ message: 'Jegyzet sikeresen törölve!' });
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 A Noteify szerver sikeresen elindult a http://localhost:${PORT} címen.`);
});