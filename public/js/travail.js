import { createApp, ref, onMounted } from 'https://unpkg.com/vue@3.5/dist/vue.esm-browser.js';
import { obtenirTravail, obtenirDisponibilites, enregistrerDisponibilites } from './api.js';

createApp({
    setup() {
        const id = document.getElementById('app').dataset.id;
        const travail = ref(null);
        const disponibilites = ref([]);
        const matricule = ref('');
        const nom = ref('');
        const creneauxChoisis = ref([]);
        const erreurs = ref([]);
        const message = ref('');

        async function chargerDisponibilites() {
            disponibilites.value = await obtenirDisponibilites(id, matricule.value);
        }

        async function envoyer() {
            erreurs.value = [];
            message.value = '';
            try {
                await enregistrerDisponibilites(id, matricule.value, nom.value, creneauxChoisis.value);
                localStorage.setItem('matricule', matricule.value);
                localStorage.setItem('nom', nom.value);
                message.value = 'Vos disponibilités ont été enregistrées.';
                await chargerDisponibilites();
            } catch (e) {
                erreurs.value = e.erreurs;
            }
        }

        onMounted(async () => {
            matricule.value = localStorage.getItem('matricule') ?? '';
            nom.value = localStorage.getItem('nom') ?? '';
            try {
                travail.value = await obtenirTravail(id);
                await chargerDisponibilites();
                creneauxChoisis.value = disponibilites.value
                    .filter((d) => d.choisi)
                    .map((d) => d.creneau_id);
            } catch (e) {
                erreurs.value = e.erreurs;
            }
        });

        return { travail, disponibilites, matricule, nom, creneauxChoisis, erreurs, message, envoyer };
    },
}).mount('#app');