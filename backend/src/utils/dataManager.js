// Couche d'abstraction pour lire/écrire dans db.js
// Temporaire

import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Récupération de __dirname en ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_PATH = join(__dirname, '../../data/db.json');

/**
 * Lit les données complètes depuis db.json
 * @returns {Object} Objet contenant users, tags, status, recipes
 */
export const readData = () => {
  const data = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(data);
};

/**
 * Écrit les données complètes dans db.json
 * @param {Object} data - Données à écrire
 */
export const writeData = (data) => {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
};

/**
 * Récupère une collection spécifique
 * @param {string} collection - Nom de la collection (users, recipes, tags, status)
 * @returns {Array} Collection demandée
 */
export const getCollection = (collection) => {
  const data = readData();
  return data[collection] || [];
};

/**
 * Met à jour une collection spécifique
 * @param {string} collection - Nom de la collection
 * @param {Array} items - Nouveaux items
 */
export const updateCollection = (collection, items) => {
  const data = readData();
  data[collection] = items;
  writeData(data);
};
