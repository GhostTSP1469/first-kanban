<script setup>
import {ref,computed,onMounted} from 'vue'
import EditModal from './components/EditModal.vue'

const API='/api/columns'
const columns=ref([])
const newColumnTitle=ref('')
const error=ref('')
const search=ref('')
const searchText=ref('')
const activeTag=ref('')
let timer=null

const isOpen=ref(false)
const mode=ref('card')
const columnTitle=ref('')
const targetColumn=ref(null)
const editCard=ref(null)
const form=ref({title:'',description:'',tags:'',dueDate:''})

const dragCard=ref(null)
const dragFrom=ref(null)
const overColumn=ref(null)
const overCard=ref(null)

onMounted(async()=>{
  try{  const res=await fetch(API)

    if(!res.ok){
        throw new Error('Failed to fetch columns')
    }
     columns.value=await res.json()
     error.value=''
  }
  catch(e){
    error.value='не удалось загрузить данные'
  }
 
})

async function saveColumn(column){
    try{
        const res=await fetch(`${API}/${column.id}`,{
            method:'PATCH',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({title:column.title,cards:column.cards})
        })
        if(!res.ok){
            throw new Error('Failed to save column')
        }
        error.value=''
    }catch(e){
      error.value='не удалось сохранить данные'
        
    }
}

async function addColumn(){
    const title=newColumnTitle.value.trim()
    if(title===''){
        return
    }
    const column={id:'col-'+Date.now(),title:title,cards:[]}
    try {
        const res = await fetch(API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(column)
        });

        if (!res.ok) {
            throw new Error('Failed to add column');
        }

        columns.value.push(column);
        newColumnTitle.value = '';
        error.value=''
    } catch (e) {
      error.value='не удалось добавить колонку'
       
    }
  
}

function renameColumn(column){
    targetColumn.value=column
    columnTitle.value=column.title
    mode.value='rename'
    isOpen.value=true
}

function saveRename(){
    const title=columnTitle.value.trim()
    if(title===''){
        return
    }
    targetColumn.value.title=title
    saveColumn(targetColumn.value)
    isOpen.value=false
}

function deleteColumn(column){
    if(column.cards.length>0){
        targetColumn.value=column
        mode.value='delete'
        isOpen.value=true
    }else{
        removeColumn(column)
    }
}

async function removeColumn(column){
  try {
    const res=await fetch(`${API}/${column.id}`,{method:'DELETE'})
    if(!res.ok){
        throw new Error('Failed to remove column')
    }
    columns.value=columns.value.filter(c=>c.id!==column.id)
    isOpen.value=false
    error.value=''
  } catch (e) {
    error.value='не удалось удалить колонку'
   
  }
}

function openCreate(column){
    mode.value='card'
    targetColumn.value=column
    editCard.value=null
    form.value={title:'',description:'',tags:'',dueDate:''}
    isOpen.value=true
}

function openEdit(column,card){
    mode.value='card'
    targetColumn.value=column
    editCard.value=card
    form.value={title:card.title,description:card.description,tags:card.tags.join(', '),dueDate:card.dueDate}
    isOpen.value=true
}

function saveCard(){
    const title=form.value.title.trim()
    if(title===''){
        return
    }
    const tags=form.value.tags.split(',').map(t=>t.trim()).filter(t=>t!=='')
    if(editCard.value){
        editCard.value.title=title
        editCard.value.description=form.value.description
        editCard.value.tags=tags
        editCard.value.dueDate=form.value.dueDate
    }else{
        targetColumn.value.cards.push({
            id:'card-'+Date.now(),
            title:title,
            description:form.value.description,
            tags:tags,
            dueDate:form.value.dueDate
        })
    }
    saveColumn(targetColumn.value)
    isOpen.value=false
}

function deleteCard(column,card){
    column.cards=column.cards.filter(c=>c.id!==card.id)
    saveColumn(column)
}

function isOverdue(card){
    if(!card.dueDate){
        return false
    }
    const today=new Date().toISOString().slice(0,10)
    return card.dueDate<today
}

function onSearch(){
    clearTimeout(timer)
    timer=setTimeout(()=>{
        searchText.value=search.value.toLowerCase()
    },300)
}

const allTags=computed(()=>{
    const tags=[]
    columns.value.forEach(column=>{
        column.cards.forEach(card=>{
            card.tags.forEach(tag=>{
                if(!tags.includes(tag)){
                    tags.push(tag)
                }
            })
        })
    })
    return tags
})

function showCard(card){
    const text=(card.title+' '+card.description).toLowerCase()
    if(!text.includes(searchText.value)){
        return false
    }
    if(activeTag.value!==''&&!card.tags.includes(activeTag.value)){
        return false
    }
    return true
}

function startDrag(column,card){
    dragFrom.value=column
    dragCard.value=card
}

function stopDrag(){
    dragCard.value=null
    dragFrom.value=null
    overColumn.value=null
    overCard.value=null
}

function dropOnColumn(column){
    moveCard(column,column.cards.length)
}

function dropOnCard(column,card){
    moveCard(column,column.cards.indexOf(card))
}

async function moveCard(column,index){
    if(!dragCard.value){
        return
    }
    const from=dragFrom.value
    const oldIndex=from.cards.indexOf(dragCard.value)
    from.cards.splice(oldIndex,1)
    if(from===column&&oldIndex<index){
        index=index-1
    }
    column.cards.splice(index,0,dragCard.value)
    stopDrag()
    await saveColumn(from)
    if(from!==column){
        await saveColumn(column)
    }
}

function touchMove(e){
    const touch=e.touches[0]
    const el=document.elementFromPoint(touch.clientX,touch.clientY)
    if(!el){
        return
    }
    const cardEl=el.closest('[data-card]')
    const columnEl=el.closest('[data-column]')
    if(cardEl){
        overCard.value=cardEl.dataset.card
    }else{
        overCard.value=null
    }
    if(columnEl){
        overColumn.value=columnEl.dataset.column
    }else{
        overColumn.value=null
    }
}

async function moveSide(column,card,step){
    const index=columns.value.indexOf(column)
    const target=columns.value[index+step]
    if(!target){
        return
    }
    column.cards=column.cards.filter(c=>c.id!==card.id)
    target.cards.push(card)
    await saveColumn(column)
    await saveColumn(target)
}

function touchEnd(){
    const column=columns.value.find(c=>c.id===overColumn.value)
    if(!column){
        stopDrag()
        return
    }
    const card=column.cards.find(c=>c.id===overCard.value)
    if(card){
        dropOnCard(column,card)
    }else{
        dropOnColumn(column)
    }
}
</script>

<template>
  <header class="top">
    <p v-if="error" class="error">{{ error }}</p>
    <h1>Kanban</h1>
    <input v-model="search" placeholder="Поиск" aria-label="Поиск" @input="onSearch">
    <select v-model="activeTag" aria-label="Фильтр по тегу">
      <option value="">Все теги</option>
      <option v-for="tag in allTags" :key="tag" :value="tag">{{ tag }}</option>
    </select>
    <form class="add-column" @submit.prevent="addColumn">
      <input v-model="newColumnTitle" placeholder="Новая колонка" aria-label="Название колонки">
      <button>Добавить</button>
    </form>
  </header>

  <main class="board">
    <section
      v-for="column in columns"
      :key="column.id"
      class="column"
      :data-column="column.id"
      :class="{over:overColumn===column.id}"
      @dragenter.prevent="overColumn=column.id"
      @dragover.prevent
      @drop="dropOnColumn(column)"
    >
      <div class="column-head">
        <h2>{{ column.title }} <span class="count">{{ column.cards.length }}</span></h2>
        <button class="icon" aria-label="Переименовать колонку" @click="renameColumn(column)">✎</button>
        <button class="icon" aria-label="Удалить колонку" @click="deleteColumn(column)">✕</button>
      </div>

      <article
        v-for="card in column.cards"
        v-show="showCard(card)"
        :key="card.id"
        class="card"
        :data-card="card.id"
        :class="{overdue:isOverdue(card),'drop-here':overCard===card.id,dragging:dragCard===card}"
        draggable="true"
        tabindex="0"
        @dragstart="startDrag(column,card)"
        @dragenter.prevent="overCard=card.id"
        @drop.stop="dropOnCard(column,card)"
        @dragend="stopDrag"
        @click="openEdit(column,card)"
        @keydown.enter="openEdit(column,card)"
        @keydown.left="moveSide(column,card,-1)"
        @keydown.right="moveSide(column,card,1)"
      >
        <div class="card-head">
          <span
            class="handle"
            aria-hidden="true"
            @click.stop
            @touchstart="startDrag(column,card)"
            @touchmove="touchMove"
            @touchend="touchEnd"
          >⠿</span>
          <h3>{{ card.title }}</h3>
          <button class="icon" aria-label="Удалить карточку" @click.stop="deleteCard(column,card)">✕</button>
        </div>
        <p v-if="card.description">{{ card.description }}</p>
        <div v-if="card.tags.length" class="tags">
          <span v-for="tag in card.tags" :key="tag" class="tag">{{ tag }}</span>
        </div>
        <time v-if="card.dueDate">{{ card.dueDate }}</time>
        <div class="move">
          <button class="icon" aria-label="Переместить в колонку слева" @click.stop="moveSide(column,card,-1)">←</button>
          <button class="icon" aria-label="Переместить в колонку справа" @click.stop="moveSide(column,card,1)">→</button>
        </div>
      </article>

      <button class="add-card" @click="openCreate(column)">+ Карточка</button>
    </section>
  </main>

  <EditModal :open="isOpen" @close="isOpen=false">
    <form v-if="mode==='rename'" class="card-form" @submit.prevent="saveRename">
      <h2>Переименовать колонку</h2>
      <input v-model="columnTitle" required placeholder="Название">
      <button>Сохранить</button>
    </form>

    <div v-else-if="mode==='delete'" class="card-form">
      <h2>Удалить колонку?</h2>
      <p>В колонке «{{ targetColumn.title }}» есть карточки: {{ targetColumn.cards.length }}. Они удалятся вместе с ней.</p>
      <div class="actions">
        <button class="secondary" @click="isOpen=false">Отмена</button>
        <button class="danger" @click="removeColumn(targetColumn)">Удалить</button>
      </div>
    </div>

    <form v-else class="card-form" @submit.prevent="saveCard">
      <h2 v-if="editCard">Редактировать</h2>
      <h2 v-else>Новая карточка</h2>
      <input v-model="form.title" maxlength="100" required placeholder="Заголовок">
      <textarea v-model="form.description" placeholder="Описание"></textarea>
      <input v-model="form.tags" placeholder="Теги через запятую">
      <input v-model="form.dueDate" type="date">
      <button>Сохранить</button>
    </form>
  </EditModal>
</template>

<style>
body{margin:0;font-family:Arial,sans-serif;background:#f1f2f4;color:#222}
button,input,select,textarea{font:inherit}
:focus-visible{outline:2px solid #2f6fed;outline-offset:2px}
</style>

<style scoped>
.top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:16px}
.top h1{margin:0 10px 0 0;font-size:24px}
.error{width:100%;margin:0;color:#c62828}
.top input,.top select{padding:8px;border:1px solid #ccc;border-radius:6px}
.add-column{display:flex;gap:6px}
button{padding:8px 12px;border:none;border-radius:6px;background:#2f6fed;color:#fff;cursor:pointer}
.board{display:flex;gap:16px;align-items:flex-start;overflow-x:auto;padding:0 16px 16px}
.column{flex:0 0 280px;background:#e3e5e8;border-radius:10px;padding:10px;border:2px solid transparent}
.column.over{border-color:#2f6fed}
.column-head{display:flex;align-items:center;gap:4px}
.column-head h2{flex:1;margin:0;font-size:16px}
.count{background:#fff;border-radius:10px;padding:0 8px;font-size:13px}
.icon{background:none;color:#555;padding:4px 6px}
.icon:hover{color:#000}
.card{background:#fff;border-radius:8px;padding:10px;margin-top:10px;cursor:grab;border-top:3px solid transparent}
.card.drop-here{border-top-color:#2f6fed}
.card.dragging{opacity:.4}
.move{display:flex;justify-content:flex-end;gap:2px;margin-top:4px}
.move .icon{font-size:13px;padding:2px 6px}
.handle{touch-action:none;cursor:grab;color:#999;padding:0 4px;user-select:none}
.card.overdue{background:#ffe5e5}
.card-head{display:flex;align-items:flex-start;gap:6px}
.card-head h3{flex:1;margin:0;font-size:15px;word-break:break-word}
.card p{margin:6px 0 0;font-size:14px;color:#555}
.tags{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}
.tag{background:#dde7ff;color:#2f4fa0;border-radius:4px;padding:2px 6px;font-size:12px}
.card time{display:block;margin-top:6px;font-size:12px;color:#777}
.card.overdue time{color:#c62828;font-weight:bold}
.add-card{width:100%;margin-top:10px;background:none;color:#444}
.add-card:hover{background:#d4d7db}
.card-form{display:flex;flex-direction:column;gap:10px}
.card-form h2{margin:0}
.card-form input,.card-form textarea{padding:8px;border:1px solid #ccc;border-radius:6px}
.card-form textarea{min-height:80px}
.card-form p{margin:0;color:#555}
.actions{display:flex;justify-content:flex-end;gap:8px}
.secondary{background:#e3e5e8;color:#222}
.danger{background:#d32f2f}
</style>
