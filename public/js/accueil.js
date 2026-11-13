import { createApp, ref, onMounted } from 'https://unpkg.com/vue@3.5/dist/vue.esm-browser.js';
import { obtenirCours, obtenirTravaux } from './api.js';

createApp({
    setup() {
        const cours = ref([]);
        const travaux = ref([]);
        const coursChoisi = ref('');
        const erreurs = ref([]);

        async function chargerTravaux() {
            erreurs.value = [];
            try {
                travaux.value = await obtenirTravaux(coursChoisi.value);
            } catch (e) {
                erreurs.value = e.erreurs;
            }
        }

        onMounted(async () => {
            try {
                cours.value = await obtenirCours();
            } catch (e) {
                erreurs.value = e.erreurs;
            }
            await chargerTravaux();
        });

        return { cours, travaux, coursChoisi, erreurs, chargerTravaux };
    },
}).mount('#app');