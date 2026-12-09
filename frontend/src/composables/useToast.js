/**
 * composables/useToast.js
 * One toast at a time. Errors stay up a little longer than successes.
 */

import { ref } from 'vue'

export function useToast() {
  const toast = ref(null)
  let timer = null

  function showToast(message, type = 'success', link = null) {
    if (timer) clearTimeout(timer)
    toast.value = { message, type, link }
    timer = setTimeout(() => { toast.value = null }, type === 'error' ? 6000 : 3500)
  }

  return { toast, showToast }
}
