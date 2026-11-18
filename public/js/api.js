import { API_URL } from './config.js';

//Appelle l'API et renvoie le JSON, ou lance { statut, erreurs } en cas d'échec.
async function requete(chemin, options = {}) {
    if (options.body) {
        options.headers = { 'Content-Type': 'application/json', ...options.headers };//Ajoute l'entête JSON si on envoie un body
    }
    const jeton = sessionStorage.getItem('jeton');
    if (jeton) {
        options.headers = { ...options.headers, Authorization: `Bearer ${jeton}` };//Ajoute le jeton si le prof est connecté
    }

    let reponse;
    try {
        reponse = await fetch(API_URL + chemin, options);
    } catch (err) {
        throw { statut: 500, erreurs: ['Impossible de joindre le serveur.'] };
    }

    if (reponse.status === 204) return null;
    const donnees = await reponse.json();
    if (!reponse.ok) throw { statut: reponse.status, erreurs: donnees.erreurs };
    return donnees;
}

export function obtenirCours() {
    return requete('/cours');
}

export function obtenirTravaux(coursId) {
    return requete(coursId ? `/travaux?cours=${encodeURIComponent(coursId)}` : '/travaux');
}

export function obtenirTravail(id) {
    return requete(`/travaux/${encodeURIComponent(id)}`);
}

export function obtenirDisponibilites(id, matricule) {
    const filtre = matricule ? `?matricule=${encodeURIComponent(matricule)}` : '';
    return requete(`/travaux/${encodeURIComponent(id)}/disponibilites${filtre}`);
}

export function enregistrerDisponibilites(id, matricule, nom, creneaux) {
    return requete(`/travaux/${encodeURIComponent(id)}/disponibilites/${encodeURIComponent(matricule)}`, {
        method: 'PUT',
        body: JSON.stringify({ nom, creneaux }),
    });
}

export function connexion(identifiant, motDePasse) {
    return requete('/connexion', {
        method: 'POST',
        body: JSON.stringify({ identifiant, motDePasse }),
    });
}

export function deconnexion() {
    return requete('/deconnexion', { method: 'POST' });
}

export function obtenirTravauxAdmin() {
    return requete('/admin/travaux');
}

export function modifierTravail(id, travail) {
    return requete(`/travaux/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(travail),
    });
}

export function ajouterCreneau(travailId, debut, fin) {
    return requete(`/travaux/${encodeURIComponent(travailId)}/creneaux`, {
        method: 'POST',
        body: JSON.stringify({ debut, fin }),
    });
}

export function modifierCreneau(id, debut, fin) {
    return requete(`/creneaux/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify({ debut, fin }),
    });
}

export function supprimerCreneau(id) {
    return requete(`/creneaux/${encodeURIComponent(id)}`, { method: 'DELETE' });
}