import {readFileSync} from 'node:fs'
const get=name=>readFileSync(new URL(name,import.meta.url),'utf8')
export function plan(){
 const {products,lessons}=JSON.parse(get('catalog.json'))
 if(products.length!==49||lessons.length!==627)throw Error('Periksa kelengkapan catalog.json')
 const encode=data=>JSON.stringify(data).replaceAll("'","''")
 return get('update.sql').replace('__LESSONS__',()=>encode(lessons)).replace('__PRODUCTS__',()=>encode(products))
}
