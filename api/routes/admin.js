import { Router } from 'express';
import { bd } from '../bd.js';
import { exigerJeton } from '../auth.js';

const routeur = Router();

//Convertit "AAAA-MM-JJ" (ou "AAAA-MM-JJ HH:MM[:SS]" si avecHeure) en Date et retourne null si invalide.
function enDate(valeur, avecHeure) {
  const motif = avecHeure ? /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?$/ : /^\d{4}-\d{2}-\d{2}$/;
  if (typeof valeur !== 'string' || !motif.test(valeur)) return null;
  const date = new Date(valeur.slice(0, 10) + 'T' + (avecHeure ? valeur.slice(11) : '00:00'));
  if (isNaN(date)) return null;
  return date;
}

//404 si le travail n'existe pas, 403 s'il appartient à un autre prof, sinon null.
async function verifierTravail(id, utilisateurId) {
  const [rangees] = await bd.execute(
    'SELECT c.utilisateur_id FROM travaux t JOIN cours c ON c.id = t.cours_id WHERE t.id = ?',
    [id]
  );
  if (rangees.length === 0) return { statut: 404, erreurs: ['Travail non trouvé.'] };
  if (rangees[0].utilisateur_id !== utilisateurId) return { statut: 403, erreurs: ['Ce travail ne vous appartient pas.'] };
  return null;
}

//404 si le créneau n'existe pas, 403 si son travail appartient à un autre prof, sinon null.
async function verifierCreneau(id, utilisateurId) {
  const [rangees] = await bd.execute(
    `SELECT c.utilisateur_id FROM creneaux cr
     JOIN travaux t ON t.id = cr.travail_id
     JOIN cours c ON c.id = t.cours_id
     WHERE cr.id = ?`,
    [id]
  );
  if (rangees.length === 0) return { statut: 404, erreurs: ['Créneau non trouvé.'] };
  if (rangees[0].utilisateur_id !== utilisateurId) return { statut: 403, erreurs: ['Ce créneau ne vous appartient pas.'] };
  return null;
}

//GET /api/admin/travaux
routeur.get('/admin/travaux', exigerJeton, async (req, res) => {
  try {
    const [travaux] = await bd.execute(
      `SELECT t.id, t.cours_id, c.titre AS cours_titre, t.titre, t.description,
              t.type, t.disponible, t.remise, t.ouvert
       FROM travaux t
       JOIN cours c ON c.id = t.cours_id
       WHERE c.utilisateur_id = ?
       ORDER BY t.remise`,
      [req.utilisateurId]
    );
    res.json(travaux.map((t) => ({ ...t, ouvert: Boolean(t.ouvert) })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreurs: ['Erreur interne du serveur.'] });
  }
});

//PUT /api/travaux/web2-tp1  corps: { titre, description, type, disponible, remise, ouvert }
routeur.put('/travaux/:id', exigerJeton, async (req, res) => {
  try {
    const probleme = await verifierTravail(req.params.id, req.utilisateurId);
    if (probleme) {
      return res.status(probleme.statut).json({ erreurs: probleme.erreurs });
    }

    const { titre, description, type, disponible, remise, ouvert } = req.body;
    const erreurs = [];
    if (typeof titre !== 'string' || titre.trim() === '') {
      erreurs.push('Le titre est requis.');
    } else if (titre.trim().length > 150) {
      erreurs.push('Le titre ne doit pas dépasser 150 caractères.');
    }
    if (typeof description !== 'string' || description.trim() === '') {
      erreurs.push('La description est requise.');
    }
    if (type !== 'individuel' && type !== 'equipe') {
      erreurs.push('Le type doit être « individuel » ou « equipe ».');
    }
    const dateDisponible = enDate(disponible, false);
    const dateRemise = enDate(remise, true);
    if (!dateDisponible) {
      erreurs.push('La date de disponibilité est invalide.');
    }
    if (!dateRemise) {
      erreurs.push('La date de remise est invalide.');
    }
    if (dateDisponible && dateRemise && dateRemise <= dateDisponible) {
      erreurs.push('La remise doit être après la disponibilité.');
    }
    if (typeof ouvert !== 'boolean') {
      erreurs.push('L’état ouvert doit être vrai ou faux.');
    }
    if (erreurs.length > 0) {
      return res.status(400).json({ erreurs });
    }

    await bd.execute(
      'UPDATE travaux SET titre = ?, description = ?, type = ?, disponible = ?, remise = ?, ouvert = ? WHERE id = ?',
      [titre.trim(), description.trim(), type, disponible, remise, ouvert, req.params.id]
    );
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreurs: ['Erreur interne du serveur.'] });
  }
});

//POST /api/travaux/web2-tp1/creneaux  corps: { debut, fin }
routeur.post('/travaux/:id/creneaux', exigerJeton, async (req, res) => {
  try {
    const probleme = await verifierTravail(req.params.id, req.utilisateurId);
    if (probleme) {
      return res.status(probleme.statut).json({ erreurs: probleme.erreurs });
    }

    const { debut, fin } = req.body;
    const erreurs = [];
    const dateDebut = enDate(debut, true);
    const dateFin = enDate(fin, true);
    if (!dateDebut) {
      erreurs.push('Le début est invalide.');
    }
    if (!dateFin) {
      erreurs.push('La fin est invalide.');
    }
    if (dateDebut && dateFin && dateFin <= dateDebut) {
      erreurs.push('La fin doit être après le début.');
    }
    if (erreurs.length > 0) {
      return res.status(400).json({ erreurs });
    }

    const prefixe = `${req.params.id}-`;
    const [rangees] = await bd.execute('SELECT id FROM creneaux WHERE id LIKE ?', [prefixe + '%']);
    const numeros = rangees
      .map((r) => r.id.slice(prefixe.length))
      .filter((suffixe) => /^\d{2}$/.test(suffixe))
      .map(Number);
    const nouvelId = prefixe + String(Math.max(0, ...numeros) + 1).padStart(2, '0');

    await bd.execute(
      'INSERT INTO creneaux (id, travail_id, debut, fin) VALUES (?, ?, ?, ?)',
      [nouvelId, req.params.id, debut, fin]
    );
    res.status(201).json({ id: nouvelId, debut, fin });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreurs: ['Erreur interne du serveur.'] });
  }
});

//PUT /api/creneaux/web2-tp1-01  corps: { debut, fin }
routeur.put('/creneaux/:id', exigerJeton, async (req, res) => {
  try {
    const probleme = await verifierCreneau(req.params.id, req.utilisateurId);
    if (probleme) {
      return res.status(probleme.statut).json({ erreurs: probleme.erreurs });
    }

    const { debut, fin } = req.body;
    const erreurs = [];
    const dateDebut = enDate(debut, true);
    const dateFin = enDate(fin, true);
    if (!dateDebut) {
      erreurs.push('Le début est invalide.');
    }
    if (!dateFin) {
      erreurs.push('La fin est invalide.');
    }
    if (dateDebut && dateFin && dateFin <= dateDebut) {
      erreurs.push('La fin doit être après le début.');
    }
    if (erreurs.length > 0) {
      return res.status(400).json({ erreurs });
    }

    await bd.execute('UPDATE creneaux SET debut = ?, fin = ? WHERE id = ?', [debut, fin, req.params.id]);
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreurs: ['Erreur interne du serveur.'] });
  }
});

//DELETE /api/creneaux/web2-tp1-01
routeur.delete('/creneaux/:id', exigerJeton, async (req, res) => {
  try {
    const probleme = await verifierCreneau(req.params.id, req.utilisateurId);
    if (probleme) {
      return res.status(probleme.statut).json({ erreurs: probleme.erreurs });
    }

    await bd.execute('DELETE FROM creneaux WHERE id = ?', [req.params.id]);
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreurs: ['Erreur interne du serveur.'] });
  }
});

export default routeur;