import axios from 'axios'

export default function api () {
  const makeRequest = axios.create({
    baseURL: '/api',
    // No fixed Content-Type: axios sends JSON for objects and multipart for FormData.
    // (axios 1.x would otherwise turn FormData into JSON and drop file uploads.)
    headers: {
      Accept: 'application/json'
    }
  })

  makeRequest.interceptors.request.use(function (config) {
    // config.headers.Authorization = `Bearer ${authContext.authState.token}`
    // config.headers.Accept = 'application/json'
    // config.headers.ContentType = 'application/json'
    return config
  }, function (error) {
    return Promise.reject(error)
  })

  makeRequest.interceptors.response.use(response => {
    return response
  }, error => {
    const code = error && error.response ? error.response.status : 0
    if (code === 401 || code === 403 || code === 419) {
      window.location.replace('/login')
    }
    return Promise.reject(error)
  }
  )

  return makeRequest
}
