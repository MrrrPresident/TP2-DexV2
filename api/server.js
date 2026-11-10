import express from 'express';
import cors from 'cors';
import routesPubliques from './routes/public.js';

const app = express();
const PORT = 3000;

//Le site (localhost:80) et l'API (localhost:3000) sont deux origines différentes : CORS est nécessaire.
app.use(cors());

//Corps JSON lu en texte, puis converti ici pour attraper un JSON invalide avec try/catch.
app.use(express.text({ type: 'application/json' }));
app.use((req, res, next) => {
    if (typeof req.body === 'string') {
        try {
            req.body = req.body === '' ? {} : JSON.parse(req.body);
        } catch (err) {
            return res.status(400).json({ erreurs: ['Le corps de la requête n’est pas du JSON valide.'] });
        }
    }
    // Express 5 laisse req.body à undefined quand il n'y a pas de corps JSON.
    if (req.body === undefined) req.body = {};
    next();
});

app.use('/api', routesPubliques);

//Aucune route ne correspond.
app.use((req, res) => {
    res.status(404).json({ erreurs: ['Ressource introuvable.'] });
});

app.listen(PORT, () => {
    console.log(`API Dex : http://localhost:${PORT}/api`);
});