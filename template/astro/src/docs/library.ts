import catalog from './catalog.json'
export type Lang = 'zh'|'en'
type Block=[string[],string[],string?]
export type Doc={slug:string,group:number,title:string[],desc:string[],blocks:Block[]}
export const sections=catalog.sections
export const pages=(catalog.pages as Doc[]).sort((a,b)=>a.group-b.group)
export function path(slug:string,locale:Lang){ return (locale==='en'?'/en':'')+'/docs'+(slug?'/'+slug:'') }
export function markdown(p:Doc,i:number){
 return ['# '+p.title[i],p.desc[i],...p.blocks.flatMap(([title,text,code])=>['## '+title[i],text[i],...(code?['```\n'+code+'\n```']:[])])].join('\n\n')+'\n'
}
export const paths=()=>[undefined,...pages.map(p=>p.slug)].map(slug=>({params:{slug}}))
export function search(i:number){return pages.map(p=>({slug:p.slug,title:p.title[i],desc:p.desc[i],body:markdown(p,i).toLowerCase()}))}
