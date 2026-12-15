import {message, notification} from 'antd'

// Top right, clear of the record entry row; at most three at a time.
notification.config({placement: 'topRight', maxCount: 3})
message.config({maxCount: 1})

const show = (type, title, description) => notification[type]({title, description, duration: 6})

// A short confirmation that does not cover the form.
export const TlaSuccess = (msg = null) => message.success(msg ?? 'Saved', 2)
export const TlaWarning = (msg = null) => show('warning', 'Warning', msg)
export const TlaError = (msg = null) => show('error', 'Error', msg)
