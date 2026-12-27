// { photo de l'album → texte alternatif }
import { readFileSync } from 'fs';
import { albumAlts } from '../../lib/seo.js';

const posts  = JSON.parse(readFileSync(new URL('./posts.json',  import.meta.url)));
const photos = JSON.parse(readFileSync(new URL('./photos.json', import.meta.url)));

export default albumAlts(posts, photos);
