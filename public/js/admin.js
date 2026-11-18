import { createApp, ref, onMounted } from 'https://unpkg.com/vue@3.5/dist/vue.esm-browser.js';
import {
    connexion, deconnexion, obtenirTravauxAdmin, modifierTravail, obtenirDisponibilites,
    ajouterCreneau, modifierCreneau, supprimerCreneau,
} from './api.js';

createApp({
    setup() {
        const connecte = ref(false);
        const identifiant = ref('');
        const motDePasse = ref('');
        const erreurs = ref([]);
        const message = ref('');
        const travaux = ref([]);
        const travailChoisi = ref(null);
        const creneaux = ref([]);
        const nouveauDebut = ref('');
        const nouveauFin = ref('');

        // Un 401 veut dire que le jeton n'est plus valide : on revient au formulaire de connexion.
        function gererErreur(e) {
            if (e.statut === 401) {
                sessionStorage.removeItem('jeton');
                connecte.value = false;
                travailChoisi.value = null;
            }
            erreurs.value = e.erreurs;
        }

        async function chargerTravaux() {
            travaux.value = await obtenirTravauxAdmin();
            connecte.value = true;
        }

        //Les créneaux du travail choisi, avec leur nombre de réponses.
        async function chargerCreneaux() {
            const dispos = await obtenirDisponibilites(travailChoisi.value.id);
            creneaux.value = dispos.map((d) => ({
                id: d.creneau_id,
                debut: d.debut.replace(' ', 'T'),
                fin: d.fin.replace(' ', 'T'),
            }));
        }

        async function seConnecter() {
            erreurs.value = [];
            try {
                const reponse = await connexion(identifiant.value, motDePasse.value);
                sessionStorage.setItem('jeton', reponse.jeton);
                motDePasse.value = '';
                await chargerTravaux();
            } catch (e) {
                gererErreur(e);
            }
        }

        async function seDeconnecter() {
            erreurs.value = [];
            try {
                await deconnexion();
            } catch (e) {
                //Jeton déjà expiré
            }
            sessionStorage.removeItem('jeton');
            connecte.value = false;
            travaux.value = [];
            travailChoisi.value = null;
        }

        async function choisirTravail(travail) {
            erreurs.value = [];
            message.value = '';
            //Copie de travail pour ne pas modifier la liste des travaux avant l'enregistrement.
            travailChoisi.value = { ...travail, remise: travail.remise.replace(' ', 'T') };
            try {
                await chargerCreneaux();
            } catch (e) {
                gererErreur(e);
            }
        }

        async function enregistrerTravail() {
            erreurs.value = [];
            message.value = '';
            try {
                await modifierTravail(travailChoisi.value.id, travailChoisi.value);
                message.value = 'Le travail a été enregistré.';
                await chargerTravaux();
            } catch (e) {
                gererErreur(e);
            }
        }

        async function creerCreneau() {
            erreurs.value = [];
            message.value = '';
            try {
                await ajouterCreneau(travailChoisi.value.id, nouveauDebut.value, nouveauFin.value);
                message.value = 'Le créneau a été ajouté.';
                nouveauDebut.value = '';
                nouveauFin.value = '';
                await chargerCreneaux();
            } catch (e) {
                gererErreur(e);
            }
        }

        async function enregistrerCreneau(creneau) {
            erreurs.value = [];
            message.value = '';
            try {
                await modifierCreneau(creneau.id, creneau.debut, creneau.fin);
                message.value = 'Le créneau a été modifié.';
                await chargerCreneaux();
            } catch (e) {
                gererErreur(e);
            }
        }

        async function retirerCreneau(creneau) {
            erreurs.value = [];
            message.value = '';
            try {
                // Nombre à jour : des étudiants ont pu répondre depuis l'ouverture du travail.
                const dispos = await obtenirDisponibilites(travailChoisi.value.id);
                const nombre = dispos.find((d) => d.creneau_id === creneau.id)?.nombre ?? 0;
                if (!confirm(`Ce créneau a ${nombre} réponses. Elles seront supprimées. Continuer ?`)) return;

                await supprimerCreneau(creneau.id);
                message.value = 'Le créneau a été supprimé.';
                await chargerCreneaux();
            } catch (e) {
                gererErreur(e);
            }
        }

        onMounted(async () => {
            if (!sessionStorage.getItem('jeton')) return;
            try {
                await chargerTravaux();
            } catch (e) {
                gererErreur(e);
            }
        });

        return {
            connecte, identifiant, motDePasse, erreurs, message, travaux, travailChoisi,
            creneaux, nouveauDebut, nouveauFin,
            seConnecter, seDeconnecter, choisirTravail, enregistrerTravail,
            creerCreneau, enregistrerCreneau, retirerCreneau,
        };
    },
}).mount('#app');