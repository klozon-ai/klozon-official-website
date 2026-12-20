import {pages,markdown} from '../docs/library'
export const prerender=true
export const GET=()=>new Response([0,1].flatMap(i=>pages.map(p=>markdown(p,i))).join('\n---\n'),{headers:{'content-type':'text/plain; charset=utf-8'}})
