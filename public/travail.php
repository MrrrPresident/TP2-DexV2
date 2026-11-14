<?php
$id = $_GET['id'] ?? '';

if (!is_string($id) || !preg_match('/^[a-z0-9-]{1,30}$/', $id)) {
    http_response_code(404);
    require __DIR__ . '/404.php';
    exit;
}

$titre = 'Travail';
require __DIR__ . '/includes/header.php';
?>

<div id="app" data-id="<?= htmlspecialchars($id) ?>" v-cloak>
    <ul v-if="erreurs.length">
        <li v-for="e in erreurs">{{ e }}</li>
    </ul>
    <p v-if="message">{{ message }}</p>

    <template v-if="travail">
        <h1>{{ travail.titre }}</h1>
        <p>{{ travail.description }}</p>
        <p>Type : {{ travail.type }} — Remise : {{ travail.remise }}</p>

        <p v-if="!travail.ouvert">Ce travail est fermé : il n'accepte plus de réponses.</p>
        <form v-else @submit.prevent="envoyer">
            <label>Matricule : <input v-model="matricule" required></label>
            <label>Nom : <input v-model="nom" required></label>
            <fieldset>
                <legend>Mes disponibilités</legend>
                <label v-for="c in travail.creneaux" :key="c.id">
                <input type="checkbox" :value="c.id" v-model="creneauxChoisis">
                {{ c.debut }} -> {{ c.fin }}
                </label>
            </fieldset>
            <button type="submit">Enregistrer</button>
        </form>

        <h2>Disponibilités des étudiants</h2>
        <table>
            <tr><th>Créneau</th><th>Nombre</th><th>Étudiants</th></tr>
            <tr v-for="d in disponibilites" :key="d.creneau_id">
                <td>{{ d.debut }} -> {{ d.fin }}</td>
                <td>{{ d.nombre }}</td>
                <td>{{ d.noms.join(', ') }}</td>
            </tr>
        </table>
    </template>
</div>
<script type="module" src="js/travail.js"></script>
<?php require __DIR__ . '/includes/footer.php'; ?>