import {defineConfig, loadEnv} from 'vite'
export default defineConfig({
  plugins:[{
    name:'portfolio-chat-api',
    configureServer(server){
      const env=loadEnv(server.config.mode,process.cwd(),'')
      if(env.GEMINI_API_KEY)process.env.GEMINI_API_KEY=env.GEMINI_API_KEY
      server.middlewares.use('/api/chat',async(req,res)=>{
        try {
          if(req.method==='POST'){
            const chunks=[]
            for await (const chunk of req) chunks.push(chunk)
            req.body=JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}')
          }
          const {default:handler}=await import('./api/chat.js')
          res.status=function(code){this.statusCode=code;return this}
          res.json=function(data){this.setHeader('Content-Type','application/json');this.end(JSON.stringify(data));return this}
          await handler(req,res)
        } catch {
          if(!res.headersSent){res.statusCode=400;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error:'Invalid chat request.'}))}
        }
      })
    }
  }],
  build:{rollupOptions:{output:{codeSplitting:{groups:[{name:'motion',test:/node_modules[\\/](gsap|lenis)/}]}},input:{home:'index.html',projects:'projects/index.html'}}}
})
