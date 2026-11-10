import { Router } from 'express';
import { bd } from '../bd.js';

const routeur = Router();

// GET /api/cours
routeur.get('/cours', async (req, res) => {
  try {
    const [cours] = await bd.query('SELECT id, titre FROM cours ORDER BY id');
    res.json(cours);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreurs: ['Erreur interne du serveur.'] });
  }
});

export default routeur;