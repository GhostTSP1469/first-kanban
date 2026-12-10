import {board,allTags} from './state.js'

function el(tag,className,text){
    const node=document.createElement(tag)
    if(className){
        node.className=className
    }
    if(text!==undefined){
        node.textContent=text
    }
    return node
}

function iconButton(text,label,action,id){
    const button=el('button','icon',text)
    button.type='button'
    button.setAttribute('aria-label',label)
    button.dataset.action=action
    button.dataset.id=id
    return button
}

function isOverdue(card){
    if(!card.dueDate){
        return false
    }
    const today=new Date().toISOString().slice(0,10)
    return card.dueDate<today
}

function showCard(card,filter){
    const text=(card.title+' '+card.description).toLowerCase()
    if(!text.includes(filter.search)){
        return false
    }
    if(filter.tag!==''&&!card.tags.includes(filter.tag)){
        return false
    }
    return true
}

function renderCard(card){
    const node=el('article','card')
    node.draggable=true
    node.tabIndex=0
    node.dataset.card=card.id
    if(isOverdue(card)){
        node.classList.add('overdue')
    }

    const head=el('div','card-head')
    head.append(el('h3','',card.title))
    head.append(iconButton('✕','Удалить карточку','delete-card',card.id))
    node.append(head)

    if(card.description){
        node.append(el('p','',card.description))
    }
    if(card.tags.length){
        const tags=el('div','tags')
        card.tags.forEach(tag=>{
            tags.append(el('span','tag',tag))
        })
        node.append(tags)
    }
    if(card.dueDate){
        node.append(el('time','',card.dueDate))
    }
    return node
}

function renderColumn(column,filter){
    const node=el('section','column')
    node.dataset.column=column.id

    const head=el('div','column-head')
    const title=el('h2','',column.title)
    title.append(el('span','count',String(column.cards.length)))
    head.append(title)
    head.append(iconButton('✎','Переименовать колонку','rename-column',column.id))
    head.append(iconButton('✕','Удалить колонку','delete-column',column.id))
    node.append(head)

    column.cards.forEach(card=>{
        if(showCard(card,filter)){
            node.append(renderCard(card))
        }
    })

    const add=el('button','add-card','+ Карточка')
    add.type='button'
    add.dataset.action='add-card'
    add.dataset.id=column.id
    node.append(add)
    return node
}

export function render(filter){
    const root=document.getElementById('board')
    root.replaceChildren()
    board.columns.forEach(column=>{
        root.append(renderColumn(column,filter))
    })

    const select=document.getElementById('tag-filter')
    const current=select.value
    select.replaceChildren(el('option','','Все теги'))
    select.firstChild.value=''
    allTags().forEach(tag=>{
        const option=el('option','',tag)
        option.value=tag
        select.append(option)
    })
    select.value=current
}
