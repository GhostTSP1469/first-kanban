import {board,findCard,addColumn,renameColumn,deleteColumn,addCard,updateCard,deleteCard} from './state.js'
import {save} from './storage.js'
import {render} from './render.js'
import {setupDnd} from './dnd.js'

const filter={search:'',tag:''}
let timer=null
let editCardId=null
let targetColumnId=null

const cardDialog=document.getElementById('card-dialog')
const cardForm=document.getElementById('card-form')
const columnDialog=document.getElementById('column-dialog')
const columnForm=document.getElementById('column-form')
const confirmDialog=document.getElementById('confirm-dialog')

function update(){
    render(filter)
}

function openCardDialog(columnId,cardId){
    targetColumnId=columnId
    editCardId=cardId
    cardForm.reset()
    document.getElementById('card-dialog-title').textContent='Новая карточка'
    if(cardId){
        const card=findCard(cardId).card
        document.getElementById('card-dialog-title').textContent='Редактировать'
        cardForm.elements.title.value=card.title
        cardForm.elements.description.value=card.description
        cardForm.elements.tags.value=card.tags.join(', ')
        cardForm.elements.dueDate.value=card.dueDate
    }
    cardDialog.showModal()
}

cardForm.addEventListener('submit',()=>{
    const title=cardForm.elements.title.value.trim()
    if(title===''){
        return
    }
    const data={
        title:title,
        description:cardForm.elements.description.value,
        tags:cardForm.elements.tags.value.split(',').map(t=>t.trim()).filter(t=>t!==''),
        dueDate:cardForm.elements.dueDate.value
    }
    if(editCardId){
        updateCard(editCardId,data)
    }else{
        addCard(targetColumnId,data)
    }
    update()
})

columnForm.addEventListener('submit',()=>{
    const title=columnForm.elements.title.value.trim()
    if(title===''){
        return
    }
    renameColumn(targetColumnId,title)
    update()
})

document.getElementById('confirm-yes').addEventListener('click',()=>{
    deleteColumn(targetColumnId)
    confirmDialog.close()
    update()
})

document.querySelectorAll('[data-close]').forEach(button=>{
    button.addEventListener('click',()=>{
        button.closest('dialog').close()
    })
})

document.getElementById('add-column').addEventListener('submit',e=>{
    e.preventDefault()
    const input=document.getElementById('column-title')
    const title=input.value.trim()
    if(title===''){
        return
    }
    addColumn(title)
    input.value=''
    update()
})

document.getElementById('search').addEventListener('input',e=>{
    clearTimeout(timer)
    timer=setTimeout(()=>{
        filter.search=e.target.value.toLowerCase()
        update()
    },300)
})

document.getElementById('tag-filter').addEventListener('change',e=>{
    filter.tag=e.target.value
    update()
})

const root=document.getElementById('board')

root.addEventListener('click',e=>{
    const button=e.target.closest('[data-action]')
    if(button){
        const id=button.dataset.id
        const action=button.dataset.action
        if(action==='add-card'){
            openCardDialog(id,null)
        }else if(action==='delete-card'){
            deleteCard(id)
            update()
        }else if(action==='rename-column'){
            targetColumnId=id
            columnForm.elements.title.value=board.columns.find(c=>c.id===id).title
            columnDialog.showModal()
        }else if(action==='delete-column'){
            const column=board.columns.find(c=>c.id===id)
            if(column.cards.length>0){
                targetColumnId=id
                document.getElementById('confirm-text').textContent='В колонке «'+column.title+'» есть карточки: '+column.cards.length+'. Они удалятся вместе с ней.'
                confirmDialog.showModal()
            }else{
                deleteColumn(id)
                update()
            }
        }
        return
    }
    const card=e.target.closest('[data-card]')
    if(card){
        const found=findCard(card.dataset.card)
        openCardDialog(found.column.id,found.card.id)
    }
})

root.addEventListener('keydown',e=>{
    const card=e.target.closest('[data-card]')
    if(card&&e.key==='Enter'){
        const found=findCard(card.dataset.card)
        openCardDialog(found.column.id,found.card.id)
    }
})

save(board)
setupDnd(update)
update()
