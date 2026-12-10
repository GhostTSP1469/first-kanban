import pluginVue from 'eslint-plugin-vue'

export default [
  { ignores: ['dist', 'node_modules', 'vanilla'] },
  ...pluginVue.configs['flat/essential'],
]
