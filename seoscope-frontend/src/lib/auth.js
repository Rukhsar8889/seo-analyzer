const KEY='seoscope_supabase_session'
const BASE=(import.meta.env.VITE_SUPABASE_URL||'').replace(/\/$/,'')
const API_KEY=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||''
function config(){if(!BASE||!API_KEY)throw new Error('Supabase is not configured for this deployment.')}
async function request(path,body){config();const r=await fetch(BASE+'/auth/v1/'+path,{method:'POST',headers:{apikey:API_KEY,'Content-Type':'application/json'},body:JSON.stringify(body)}),d=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(d.msg||d.message||d.error_description||'Authentication failed.');e.response={data:d,status:r.status};throw e}return d}
export function saveSession(d){if(!d?.access_token||!d?.refresh_token)return null;const s={access_token:d.access_token,refresh_token:d.refresh_token,expires_at:d.expires_at||Math.floor(Date.now()/1000)+(d.expires_in||3600),user:d.user||null};localStorage.setItem(KEY,JSON.stringify(s));return s}
export function getSavedSession(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch{return null}}
export function clearSession(){localStorage.removeItem(KEY)}
export async function signIn(email,password){return saveSession(await request('token?grant_type=password',{email,password}))}
export async function signUp(name,email,password){const d=await request('signup',{email,password,data:{full_name:name}});return d.access_token?saveSession(d):null}
export async function signOut(){const s=getSavedSession();if(s?.access_token){try{await fetch(BASE+'/auth/v1/logout',{method:'POST',headers:{apikey:API_KEY,Authorization:'Bearer '+s.access_token}})}catch{}}clearSession()}
let refreshing
export async function freshAccessToken(){let s=getSavedSession();if(!s?.access_token)throw new Error('Your session has expired. Please sign in again.');if(Number(s.expires_at)>Math.floor(Date.now()/1000)+45)return s.access_token;if(!s.refresh_token){clearSession();throw new Error('Your session has expired. Please sign in again.')}if(!refreshing)refreshing=request('token?grant_type=refresh_token',{refresh_token:s.refresh_token}).then(saveSession).finally(()=>{refreshing=null});s=await refreshing;if(!s?.access_token){clearSession();window.dispatchEvent(new Event('seoscope:auth-expired'));throw new Error('Your session has expired. Please sign in again.')}return s.access_token}
