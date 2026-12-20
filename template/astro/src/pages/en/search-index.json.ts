import { catalog } from '../../lib/search-catalog';
export const prerender = true;
export const GET = () => Response.json(catalog('en'));
