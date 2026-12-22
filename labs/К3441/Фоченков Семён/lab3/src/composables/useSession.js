import {ref} from 'vue'
import {request} from '../../../shared/client.js'
const name = ref('')
export function useSession() {
  async function restore() {
    name.value = (await request('me').catch(()=>null))?.name || ''
  }
  async function login(action, data) {
    name.value = (await request(action, data)).name
  }
  async function logout() {
    await request('logout', {})
    name.value = ''
  }
  return {name,restore,login,logout}
}
