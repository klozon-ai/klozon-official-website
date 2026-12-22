import {version} from '../lib/release.json'
import {absoluteUrl} from '../lib/seo'
import {pages,path,type Lang} from '../docs/library'
import type {APIRoute} from 'astro'
export const GET:APIRoute=({site})=>{
 const root=new URL(absoluteUrl('/',site)).origin
 const index=(['zh','en'] as Lang[]).map((locale,i)=>'## '+locale+'\n\n'+pages.map(p=>'- ['+p.title[i]+']('+root+path(p.slug,locale)+'.md): '+p.desc[i]).join('\n')).join('\n\n')
 return new Response('# Klozon '+version+'\n\n> Operation Contract 3 · Build and run websites, apps and mini programs with AI agents on one shared backend\n\n[Full manual]('+root+'/llms-full.txt)\n\n'+index,{headers:{'content-type':'text/plain; charset=utf-8'}})
}
