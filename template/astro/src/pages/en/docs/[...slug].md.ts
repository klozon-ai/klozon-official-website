import {pages, markdown} from '../../../docs/library'
import type {APIRoute} from 'astro'
export const prerender=true
export const getStaticPaths=()=>pages.map(p=>({params:{slug:p.slug}}))
export const GET:APIRoute=({params})=>new Response(markdown(pages.find(p=>p.slug===params.slug)!,['zh','en'].indexOf('en')),{headers:{'content-type':'text/markdown; charset=utf-8'}})
