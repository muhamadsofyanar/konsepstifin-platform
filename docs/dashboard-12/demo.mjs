import {build} from 'vite'
import {writeFileSync} from 'node:fs'
const result=await build({configFile:false,define:{'process.env.NODE_ENV':'"production"'},build:{write:false,lib:{entry:'docs/dashboard-12/demo.jsx',formats:['iife'],name:'Preview'}}})
const output=result[0].output
writeFileSync('Akademi-STIFIn.html','<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Akademi • Konsep STIFIn</title><style>body{margin:0;background:#f6f9fa}'+output.find(x=>x.type==='asset').source+'</style><div id="app"></div><script>'+output.find(x=>x.type==='chunk').code.replaceAll('</script','<\\/script')+'</script></html>')
