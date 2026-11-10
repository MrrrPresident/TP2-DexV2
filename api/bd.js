import mysql from 'mysql2/promise';

// Pool partagé par toutes les routes (XAMPP : root sans mot de passe).
export const bd = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'DexAppBD',
  // Garde les DATE/DATETIME en texte : sinon mysql2 les convertit en Date JS et le JSON sort en UTC (heure décalée).
  dateStrings: true,
});
