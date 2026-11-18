<?php
    $titre = 'Administration';
    require __DIR__ . '/includes/header.php';
?>

<div id="app" v-cloak>
    <ul v-if="erreurs.length">
        <li v-for="e in erreurs">{{ e }}</li>
    </ul>

    <form v-if="!connecte" @submit.prevent="seConnecter">
        <h1>Connexion</h1>
        <label>Identifiant : <input v-model="identifiant" required></label>
        <label>Mot de passe : <input type="password" v-model="motDePasse" required></label>
        <button type="submit">Se connecter</button>
    </form>

    <template v-else>
        <button @click="seDeconnecter">Se déconnecter</button>
        <p v-if="message">{{ message }}</p>

        <h1>Mes travaux</h1>
        <ul>
            <li v-for="t in travaux" :key="t.id">
                {{ t.titre }} ({{ t.cours_titre }})
                <button @click="choisirTravail(t)">Modifier</button>
            </li>
        </ul>

        <template v-if="travailChoisi">
            <form @submit.prevent="enregistrerTravail">
                <h2>Modifier : {{ travailChoisi.id }}</h2>
                <label>Titre : <input v-model="travailChoisi.titre" required></label>
                <label>Description : <textarea v-model="travailChoisi.description" required></textarea></label>
                <label>Type :
                <select v-model="travailChoisi.type">
                    <option value="individuel">Individuel</option>
                    <option value="equipe">Équipe</option>
                </select>
                </label>
                <label>Disponible : <input type="date" v-model="travailChoisi.disponible" required></label>
                <label>Remise : <input type="datetime-local" v-model="travailChoisi.remise" required></label>
                <label><input type="checkbox" v-model="travailChoisi.ouvert"> Ouvert</label>
                <button type="submit">Enregistrer</button>
            </form>

            <h2>Créneaux</h2>
            <ul>
                <li v-for="c in creneaux" :key="c.id">
                {{ c.id }} :
                <input type="datetime-local" v-model="c.debut"> -> <input type="datetime-local" v-model="c.fin">
                <button @click="enregistrerCreneau(c)">Modifier</button>
                <button @click="retirerCreneau(c)">Supprimer</button>
                </li>
            </ul>

            <form @submit.prevent="creerCreneau">
                <label>Début : <input type="datetime-local" v-model="nouveauDebut" required></label>
                <label>Fin : <input type="datetime-local" v-model="nouveauFin" required></label>
                <button type="submit">Ajouter un créneau</button>
            </form>
        </template>
    </template>
</div>

<script type="module" src="js/admin.js"></script>

<?php 
    require __DIR__ . '/includes/footer.php';
?>