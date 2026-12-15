import {useState} from 'react'
import PropTypes from 'prop-types'
import {Form} from 'antd'
import {useNavigate} from 'react-router-dom'
import {TlaModal} from './pop-ups/tla-modal'
import FormActions from './form-actions'
import {TlaError, TlaSuccess} from '../utils/messages'
import {errorMessage} from '../store/api'

/**
 * Dialog with a form that is sent as FormData (with _method PUT when editing). Closes on
 * success; on failure it stays open and says why.
 */
export default function TlaFormWrapper({onSubmit, initialValues, formTitle, children, width = 520, customForm}) {
    const navigate = useNavigate()
    const [ownForm] = Form.useForm()
    const form = customForm ?? ownForm
    const [saving, setSaving] = useState(false)

    const submit = (values) => {
        setSaving(true)
        const formData = new FormData()
        values.id !== 0 && formData.append('_method', 'PUT')
        for (const key in values) {
            if (Object.prototype.hasOwnProperty.call(values, key)) {
                formData.append(key, values[key])
            }
        }

        // onSubmit: a store mutation (has unwrap) or a function returning a promise.
        const request = onSubmit(formData)
        Promise.resolve(request?.unwrap ? request.unwrap() : request).then(() => {
            setSaving(false)
            TlaSuccess()
            form.resetFields()
            navigate(-1)
        }).catch((error) => {
            setSaving(false)
            TlaError(errorMessage(error, 'Not saved. Try again.'))
        })
    }

    return (
        <TlaModal title={formTitle} width={width}>
            <Form form={form} onFinish={submit} layout={'vertical'} name={'createForm'} initialValues={initialValues}
                  requiredMark={false}>
                {children}
                <FormActions saving={saving}/>
            </Form>
        </TlaModal>
    )
}

TlaFormWrapper.propTypes = {
    initialValues: PropTypes.object,
    formTitle: PropTypes.any,
    onSubmit: PropTypes.func,
    width: PropTypes.any,
    children: PropTypes.any,
    customForm: PropTypes.any,
}
