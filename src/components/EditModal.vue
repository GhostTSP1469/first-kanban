<script setup>
import {onMounted,onUnmounted} from 'vue'
defineProps({
  open: Boolean
})
const emit=defineEmits(['close'])

function onKey(e){
    if(e.key==='Escape'){
        emit('close')
    }
}

onMounted(()=>{
    window.addEventListener('keydown',onKey)
})

onUnmounted(()=>{
    window.removeEventListener('keydown',onKey)
})
</script>

<template>
  <div v-if="open" class="overlay" @click="emit('close')">
    <div class="window" @click.stop>
      <button class="close" aria-label="Закрыть" @click="emit('close')">✕</button>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.overlay{position:fixed;inset:0;background:rgba(0,0,0,.5);display:grid;place-items:center;padding:16px}
.window{position:relative;background:#fff;padding:20px;border-radius:8px;width:100%;max-width:400px}
.close{position:absolute;top:10px;right:10px;background:none;border:none;font-size:18px;cursor:pointer;color:#555}
</style>
