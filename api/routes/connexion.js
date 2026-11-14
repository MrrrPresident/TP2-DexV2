import { Router } from 'express';
import bcrypt from 'bcrypt';
import { bd } from '../bd.js';
import { creerJeton, supprimerJeton, exigerJeton } from '../auth.js';

const routeur = Router();

//POST /api/connexion  corps : { identifiant, motDePasse }
routeur.post('/connexion', async (req, res) => {
  try {
    const { identifiant, motDePasse } = req.body;
    if (typeof identifiant !== 'string' || identifiant === '' ||
        typeof motDePasse !== 'string' || motDePasse === '') {
      return res.status(400).json({ erreurs: ['L’identifiant et le mot de passe sont requis.'] });
    }

    const [utilisateurs] = await bd.execute(
      'SELECT id, mot_de_passe_hache FROM utilisateurs WHERE identifiant = ?',
      [identifiant]
    );
    const utilisateur = utilisateurs[0];

    if (!utilisateur || !(await bcrypt.compare(motDePasse, utilisateur.mot_de_passe_hache))) {
      return res.status(401).json({ erreurs: ['Identifiant ou mot de passe invalide.'] });
    }

    res.json({ jeton: creerJeton(utilisateur.id) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreurs: ['Erreur interne du serveur.'] });
  }
});

//POST /api/deconnexion  en-tête : Authorization: Bearer <jeton>
routeur.post('/deconnexion', exigerJeton, (req, res) => {
  supprimerJeton(req.jeton);
  res.status(204).end();
});

export default routeur;