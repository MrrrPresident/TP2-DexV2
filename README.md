# Dex : planification des démonstrations

Dex permet à un enseignant de proposer des créneaux de démonstration pour ses travaux, et aux étudiants d'indiquer leurs disponibilités.

Contrairement au TP1, où chaque page était construite par PHP, le site PHP ne fait ici qu'afficher la structure des pages. Les données sont chargées par Vue.js depuis une API REST Express, qui seule accède à la base de données.

## Structure

- `init.sql` : création de la base `DexAppBD` et données de démonstration
- `api/` : l'API REST (Node.js, Express 5, mysql2)
- `public/` : le site (PHP, Vue.js 3)

## Fonctionnalités

**Côté étudiant**
- Liste des travaux ouverts, avec un filtre par cours
- Page d'un travail : sa description, ses créneaux et le tableau des disponibilités de tous les étudiants
- Enregistrement de ses disponibilités avec son matricule et son nom. Le matricule et le nom sont retenus dans le navigateur pour les visites suivantes, et les créneaux déjà choisis sont cochés automatiquement.

**Côté enseignant (page Administration)**
- Connexion et déconnexion par jeton
- Liste de ses travaux et modification d'un travail : titre, description, type, dates, ouvert ou fermé
- Ajout, modification et suppression des créneaux. Avant une suppression, une confirmation indique le nombre de réponses qui seront perdues.

## Installation

### 1. Base de données
Démarrer MySQL dans XAMPP, puis importer `init.sql` :
- dans phpMyAdmin, onglet **Importer** ;
- ou en ligne de commande : `mysql -u root < init.sql`

Le script peut être relancé sans erreur : il recrée la base au complet.

### 2. API
```bash
cd api
npm install
npm start
```
L'API écoute à l'adresse `http://localhost:3000/api`. Elle doit être redémarrée après chaque modification du code. Les jetons de connexion sont gardés en mémoire : un redémarrage déconnecte donc les enseignants.

### 3. Site
Placer le projet dans `C:\xampp\htdocs\`, démarrer Apache, puis ouvrir :
`http://localhost/TP2-DexV2/public/`

L'adresse de l'API utilisée par le site se trouve dans `public/js/config.js`.

## Comptes de démonstration

| Identifiant | Mot de passe | Enseignant |
|---|---|---|
| `prof` | `dex2026` | Claire Dubois |
| `prof2` | `web2026` | Marc Tremblay |

## Choix de conception

- **`GET /api/travaux/:id/disponibilites?matricule=...`** : le paramètre `matricule` est optionnel. Il ajoute `choisi: true/false` à chaque créneau, ce qui permet de cocher les choix de l'étudiant sans exposer les matricules des autres.
- Les modifications et suppressions qui réussissent répondent **204** (pas de contenu).
- Si un étudiant répond à un travail fermé, l'API renvoie **409**. Cette vérification passe avant celle des données (400).
- Le jeton de connexion expire après **2 heures**.
- Le numéro d'un nouveau créneau est le plus grand numéro existant + 1 (par exemple `web2-tp1-04`).
- Le dossier du site s'appelle `public/`, et les gabarits s'appellent `includes/header.php` et `includes/footer.php`.

- J'ai ajouté une feuille de style (`public/css/styles.css`) qui n'était pas demandée dans l'énoncé, pour mon plaisir et pour que le site soit plus beau.