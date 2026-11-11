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


// GET /api/travaux/:id
routeur.get('/travaux/:id', async (req, res) => {
  try {
    const [travaux] = await bd.execute(
      'SELECT id, cours_id, titre, description, type, disponible, remise, ouvert FROM travaux WHERE id = ?',
      [req.params.id]
    );

    if (travaux.length === 0) {
      return res.status(404).json({ erreurs: ['Travail non trouvé.'] });  
    }

    const travail = travaux[0];
    //Récupérer les créneaux associés au travail
    const [creneaux] = await bd.execute(
      'SELECT id, debut, fin FROM creneaux WHERE travail_id = ? ORDER BY debut',
      [travail.id]
    );
    res.json({ ...travail, ouvert: Boolean(travail.ouvert), creneaux });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreurs: ['Erreur interne du serveur.'] });
  }
});

//GET /api/travaux/:id/disponibilites
routeur.get('/travaux/:id/disponibilites', async (req, res) => {
  try {
    //Vérifier si le travail existe
    const [travaux] = await bd.execute('SELECT id FROM travaux WHERE id = ?', [req.params.id]);
    if (travaux.length === 0) {
      return res.status(404).json({ erreurs: ['Travail non trouvé.'] });
    }

    //Récupérer les créneaux et les disponibilités associées au travail
    const [creneaux] = await bd.execute(
      'SELECT id, debut, fin FROM creneaux WHERE travail_id = ? ORDER BY debut',
      [req.params.id]
    );

    //Récupérer les disponibilités associées au travail
    const [dispos] = await bd.execute(
      'SELECT creneau_id, nom FROM disponibilites WHERE travail_id = ? ORDER BY nom',
      [req.params.id]
    );

    const resultat = creneaux.map((creneau) => {
      const disponibilitesPourCreneau = dispos.filter((dispo) => dispo.creneau_id === creneau.id);
      return {
        creneau_id: creneau.id,
        debut: creneau.debut,
        fin: creneau.fin,
        nombre: disponibilitesPourCreneau.length,
        noms: disponibilitesPourCreneau.map((dispo) => dispo.nom)
      };
    });

    res.json(resultat);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreurs: ['Erreur interne du serveur.'] });
  }
});

export default routeur;