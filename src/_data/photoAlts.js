// { nom de fichier en minuscules → texte alternatif } pour l'album
import { readFileSync } from 'fs';
import { albumAlts } from '../../lib/seo.js';

const posts = JSON.parse(readFileSync(new URL('./posts.json', import.meta.url)));

export default albumAlts(posts);
