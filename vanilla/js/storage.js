const KEY='kanban-board'

export function load(){
    try{
        const text=localStorage.getItem(KEY)
        if(!text){
            return null
        }
        return JSON.parse(text)
    }catch(e){
        return null
    }
}

export function save(board){
    try{
        localStorage.setItem(KEY,JSON.stringify(board))
    }catch(e){
        alert('Не удалось сохранить доску')
    }
}
