import crypto from 'node:crypto';

const DUREE_JETON = 2 * 60 * 60 * 1000; // 2 heures, en millisecondes
const jetons = new Map();

export function creerJeton(utilisateurId) {
  const jeton = crypto.randomBytes(32).toString('hex');
  jetons.set(jeton, { utilisateurId, expire: Date.now() + DUREE_JETON });
  return jeton;
}

export function supprimerJeton(jeton) {
  jetons.delete(jeton);
}

//Routes protégées : 401 si le jeton est absent, inconnu ou expiré.
export function exigerJeton(req, res, next) {
  const entete = req.headers.authorization ?? '';
  const jeton = entete.startsWith('Bearer ') ? entete.slice(7) : '';
  const session = jetons.get(jeton);

  if (!session || session.expire < Date.now()) {
    jetons.delete(jeton);
    return res.status(401).json({ erreurs: ['Authentification requise.'] });
  }

  req.utilisateurId = session.utilisateurId;
  req.jeton = jeton;
  next();
}