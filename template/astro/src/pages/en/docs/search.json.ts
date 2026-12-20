import {search} from '../../../docs/library'
export const prerender=true
export const GET=()=>Response.json(search(['zh','en'].indexOf('en')))
