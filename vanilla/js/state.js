import {load,save} from './storage.js'

function defaultBoard(){
    return {
        columns:[
            {id:'col-1',title:'To Do',cards:[]},
            {id:'col-2',title:'In Progress',cards:[]},
            {id:'col-3',title:'Done',cards:[]}
        ]
    }
}

export const board=load()||defaultBoard()

function findColumn(columnId){
    return board.columns.find(c=>c.id===columnId)
}

export function findCard(cardId){
    for(const column of board.columns){
        const card=column.cards.find(c=>c.id===cardId)
        if(card){
            return {column,card}
        }
    }
    return null
}

export function addColumn(title){
    board.columns.push({id:'col-'+Date.now(),title:title,cards:[]})
    save(board)
}

export function renameColumn(columnId,title){
    findColumn(columnId).title=title
    save(board)
}

export function deleteColumn(columnId){
    board.columns=board.columns.filter(c=>c.id!==columnId)
    save(board)
}

export function addCard(columnId,data){
    findColumn(columnId).cards.push({id:'card-'+Date.now(),...data})
    save(board)
}

export function updateCard(cardId,data){
    const found=findCard(cardId)
    Object.assign(found.card,data)
    save(board)
}

export function deleteCard(cardId){
    const found=findCard(cardId)
    found.column.cards=found.column.cards.filter(c=>c.id!==cardId)
    save(board)
}

export function moveCard(cardId,toColumnId,index){
    const found=findCard(cardId)
    const from=found.column
    const to=findColumn(toColumnId)
    const oldIndex=from.cards.indexOf(found.card)
    from.cards.splice(oldIndex,1)
    if(from===to&&oldIndex<index){
        index=index-1
    }
    to.cards.splice(index,0,found.card)
    save(board)
}

export function allTags(){
    const tags=[]
    board.columns.forEach(column=>{
        column.cards.forEach(card=>{
            card.tags.forEach(tag=>{
                if(!tags.includes(tag)){
                    tags.push(tag)
                }
            })
        })
    })
    return tags
}
