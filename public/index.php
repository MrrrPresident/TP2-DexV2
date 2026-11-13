<?php
    $titre = 'Accueil';
    require __DIR__ . '/includes/header.php';
?>
<div id="app" v-cloak>
    <ul v-if="erreurs.length">
        <li v-for="e in erreurs">{{ e }}</li>
    </ul>

    <label>Cours :
        <select v-model="coursChoisi" @change="chargerTravaux">
            <option value="">Tous les cours</option>
            <option v-for="c in cours" :key="c.id" :value="c.id">{{ c.id }} — {{ c.titre }}</option>
        </select>
    </label>

    <p v-if="travaux.length === 0">Aucun travail ouvert.</p>
    <ul>
        <li v-for="t in travaux" :key="t.id">
        <a :href="'travail.php?id=' + t.id">{{ t.titre }}</a>
        ({{ t.cours_id }}) — remise : {{ t.remise }}
        </li>
    </ul>
</div>
</main>
<script type="module" src="js/accueil.js"></script>
<?php require __DIR__ . '/includes/footer.php'; ?>