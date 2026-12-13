import {readFileSync} from 'node:fs'
const read = path=>readFileSync(new URL(path,import.meta.url),'utf8')
export function plan(){
 const rows=[]
 for(const line of read('cases.txt').split(/\r?\n/)){
  if(!line.trim()||line.startsWith('#'))continue
  const [key,theme,practice,...items]=line.split('|')
  const exam=items.map((item,i)=>{
    const [question,correct,...options]=item.split(';').map(s=>s.trim())
    if(!correct||options.length!==2)throw Error(theme)
    const answer=(theme.length+i*2)%3
    options.splice(answer,0,correct)
    return {question,options,answer}
  })
  if(exam.length!==3)throw Error(theme)
  rows.push({key,theme,practice:practice.split('~'),exam})
 }
 const applied=read('applied.txt').trim().split(/\r?\n/).map((line,index)=>{
  const [title,body,question,correct,...options]=line.split('|')
  if(options.length!==2)throw Error(title)
  const answer=index%3
  options.splice(answer,0,correct)
  return {num:String(index+1).padStart(2,'0'), title,body,item:{question,options,answer}}
 })
 if(applied.length!==35)throw Error('Periksa jumlah studi kasus')
 const seed=['049-workshop-lms','050-outline'].map(file=>read('../migrations/'+file+'.sql').replace(/^BEGIN;|COMMIT;\s*$/g,'')).join('\n')
 return "SET LOCAL lock_timeout='5s';\n"+seed+'\n'+read('publish.sql').replace('__APPLIED__',()=>JSON.stringify(applied).replaceAll("'","''")).replace('__CASES__',()=>JSON.stringify(rows).replaceAll("'","''"))
}
