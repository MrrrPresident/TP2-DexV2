import { Router } from 'express';
import { bd } from '../bd.js';

const routeur = Router();

//GET /api/cours
routeur.get('/cours', async (req, res) => {
  try {
    const [cours] = await bd.query('SELECT id, titre FROM cours ORDER BY id');
    res.json(cours);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreurs: ['Erreur interne du serveur.'] });
  }
});

//GET /api/travaux
routeur.get('/travaux', async (req, res) => {
  try {
    let sql = 'SELECT id, cours_id, titre, description, type, disponible, remise, ouvert FROM travaux WHERE ouvert = TRUE';
    const params = [];

    //GET /api/travaux?cours=<id>
    if (req.query.cours) {
      sql += ' AND cours_id = ?';
      params.push(req.query.cours);
    }

    const [travaux] = await bd.execute(sql, params);
    res.json(travaux.map((t) => ({ ...t, ouvert: Boolean(t.ouvert) })));
  } catch (err) {
      console.error(err);
      res.status(500).json({ erreurs: ['Erreur interne du serveur.'] });
  }
});

export default routeur;