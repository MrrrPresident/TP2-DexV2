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
      'SELECT creneau_id, nom, matricule FROM disponibilites WHERE travail_id = ? ORDER BY nom',
      [req.params.id]
    );

    const resultat = creneaux.map((creneau) => {
      const disponibilitesPourCreneau = dispos.filter((dispo) => dispo.creneau_id === creneau.id);
      return {
        creneau_id: creneau.id,
        debut: creneau.debut,
        fin: creneau.fin,
        nombre: disponibilitesPourCreneau.length,
        noms: disponibilitesPourCreneau.map((dispo) => dispo.nom),
        choisi: disponibilitesPourCreneau.some((dispo) => dispo.matricule === req.query.matricule)
      };
    });

    res.json(resultat);
  } catch (err) {
      console.error(err);
      res.status(500).json({ erreurs: ['Erreur interne du serveur.'] });
  }
});

//PUT /api/travaux/:id/disponibilites/:matricule
routeur.put('/travaux/:id/disponibilites/:matricule', async (req, res) => {
  let connexion;
  try {
    const { id, matricule } = req.params;
    const { nom, creneaux } = req.body;

    const [travaux] = await bd.execute('SELECT ouvert FROM travaux WHERE id = ?', [id]);
    if (travaux.length === 0) {
      return res.status(404).json({ erreurs: ['Travail non trouvé.'] });
    }
    if (!travaux[0].ouvert) {
      return res.status(409).json({ erreurs: ['Ce travail est fermé.'] });
    }

    const erreurs = [];
    if (!nom || typeof nom !== 'string' || nom.trim() === '') {
      erreurs.push('Le nom est requis et doit être une chaîne de caractères non vide.');
    }
    if (!Array.isArray(creneaux)) {
      erreurs.push('Les créneaux sont requis et doivent être un tableau.');
    }

    if (erreurs.length > 0) {
      return res.status(400).json({ erreurs });
    }

    //Vérifier que les créneaux sont valides pour ce travail
    const [rangees] = await bd.execute('SELECT id FROM creneaux WHERE travail_id = ?', [id]);
    const idsValides = rangees.map((r) => r.id);
    for (const creneauId of creneaux) {
      if (!idsValides.includes(creneauId)) {
        return res.status(400).json({ erreurs: [`Le créneau ${creneauId} n'est pas valide pour ce travail.`] });
      }
    }

    await bd.execute('DELETE FROM disponibilites WHERE travail_id = ? AND matricule = ?', [id, matricule]);
    for (const creneauId of new Set(creneaux)) {
      await bd.execute(
        'INSERT INTO disponibilites (travail_id, creneau_id, matricule, nom) VALUES (?, ?, ?, ?)',
        [id, creneauId, matricule, nom.trim()]
      );
    }
    res.status(204).end();
  } catch (err) {
      console.error(err);
      res.status(500).json({ erreurs: ['Erreur interne du serveur.'] });
  }
});

export default routeur;