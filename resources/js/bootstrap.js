import axios from 'axios'

// Send the session cookie and mark requests as AJAX so Laravel answers with JSON.
axios.defaults.withCredentials = true
axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest'

window.axios = axios
