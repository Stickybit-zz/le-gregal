// Mois ayant des billets ("2008-10"), pour rediriger les archives de l'ancien blog
import { readFileSync } from 'fs';

const posts = JSON.parse(readFileSync(new URL('./posts.json', import.meta.url)));

export default [...new Set(posts.map(p => p.published.slice(0, 7)))].sort();
