import http from 'node:http'
import {readFile,writeFile} from 'node:fs/promises'
const server=http.createServer(async (req,res)=>{
  try{
    if(req.url=='/')
    {res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8'})
        
        res.end('главная')}
    else if(req.url=='/columns' && req.method=='GET')

    {
        const text=await readFile('./db.json','utf-8')
        const db=JSON.parse(text)
        if(db.columns.length===0){
    db.columns=[
        {id:'col-1',title:'To Do',cards:[]},
        {id:'col-2',title:'In Progress',cards:[]},
        {id:'col-3',title:'Done',cards:[]}
    ]
    await writeFile('./db.json',JSON.stringify(db,null,2))
}
res.writeHead(200,{
    'Content-Type':'application/json; charset=utf-8',
    'Access-Control-Allow-Origin':'*'
})
        res.end(JSON.stringify(db.columns))
}
 else if(req.url=='/columns' && req.method=='POST'){
    let body=''
    for await (const chunk of req){
        body+=chunk
    }
    const newColumn=JSON.parse(body)
    const text=await readFile('./db.json','utf-8')
    const db=JSON.parse(text)
    db.columns.push(newColumn)
    await writeFile('./db.json',JSON.stringify(db,null,2),'utf-8')
    res.writeHead(201,{'Content-Type':'application/json; charset=utf-8'})
    res.end(JSON.stringify(newColumn))
 }  
 else if(req.url.startsWith('/columns/') && req.method=='PATCH'){  
const id=req.url.split('/')[2]
    let body=''
    for await(const chunk of req){
        body+=chunk
    }
    const changes=JSON.parse(body)

    const text=await readFile('./db.json','utf-8')
    const db=JSON.parse(text)
    const column=db.columns.find(c=>c.id===id)

    if(!column){
        res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'})
        res.end('нет такой колонки')
        return
    }

    column.title=changes.title
    column.cards=changes.cards
    await writeFile('./db.json',JSON.stringify(db,null,2))

    res.writeHead(200,{'Content-Type':'application/json; charset=utf-8'})
    res.end(JSON.stringify(column))


  }
      
  else if(req.url.startsWith('/columns/') && req.method=='DELETE'){
    const id=req.url.split('/')[2]
    const text=await readFile('./db.json','utf-8')
    const db=JSON.parse(text)
   db.columns=db.columns.filter(c=>c.id!==id)
    await writeFile('./db.json',JSON.stringify(db,null,2))
    res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8'})
    res.end('delete successful')
  }


    else{res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'})
        res.end('not found')}
  }catch(error){
    console.error('Server error:',error)
    res.writeHead(500,{'Content-Type':'text/plain; charset=utf-8'})
    res.end('server error')
  }
})

server.listen(3002,()=>{
    console.log('server on http://127.0.0.1:3002')
})
