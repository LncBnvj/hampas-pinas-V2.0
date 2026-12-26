import { createClient } from '@supabase/supabase-js'
const url = import.meta.env.VITE_SUPABASE_URL
// the anon / publishable key is meant to be public: Row Level Security is what protects the data
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
// "Keep me signed in": remembered sessions use localStorage, others end when the browser closes
const storage = {
  getItem: (k) => sessionStorage.getItem(k) ?? localStorage.getItem(k),
  setItem: (k, v) => (localStorage.getItem('hp-keep') === '0' ? sessionStorage : localStorage).setItem(k, v),
  removeItem: (k) => { sessionStorage.removeItem(k); localStorage.removeItem(k) },
}
export const supabase = url && key ? createClient(url, key, { auth: { storage } }) : null
