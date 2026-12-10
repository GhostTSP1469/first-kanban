import {moveCard} from './state.js'

let dragId=null

function clearMarks(){
    document.querySelectorAll('.over').forEach(n=>n.classList.remove('over'))
    document.querySelectorAll('.drop-here').forEach(n=>n.classList.remove('drop-here'))
}

export function setupDnd(onChange){
    const root=document.getElementById('board')

    root.addEventListener('dragstart',e=>{
        const card=e.target.closest('[data-card]')
        if(!card){
            return
        }
        dragId=card.dataset.card
        card.classList.add('dragging')
    })

    root.addEventListener('dragover',e=>{
        const column=e.target.closest('[data-column]')
        if(!column||!dragId){
            return
        }
        e.preventDefault()
        clearMarks()
        column.classList.add('over')
        const card=e.target.closest('[data-card]')
        if(card){
            card.classList.add('drop-here')
        }
    })

    root.addEventListener('drop',e=>{
        const column=e.target.closest('[data-column]')
        if(!column||!dragId){
            return
        }
        e.preventDefault()
        const cards=[...column.querySelectorAll('[data-card]')].map(n=>n.dataset.card)
        const target=e.target.closest('[data-card]')
        let index=cards.length
        if(target){
            index=cards.indexOf(target.dataset.card)
        }
        moveCard(dragId,column.dataset.column,index)
        dragId=null
        onChange()
    })

    root.addEventListener('dragend',()=>{
        dragId=null
        clearMarks()
        document.querySelectorAll('.dragging').forEach(n=>n.classList.remove('dragging'))
    })
}
