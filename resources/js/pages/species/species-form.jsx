import {Form, Input} from 'antd'
import {useLocation, useNavigate} from 'react-router'
import {TlaError, TlaSuccess} from '../../utils/messages'
import {TlaModal} from '../../commons/pop-ups/tla-modal'
import FormActions from '../../commons/form-actions'
import {useAddSpeciesMutation, useUpdateSpeciesMutation} from '../../store/species-api'
import {errorMessage} from '../../store/api'

export default function SpeciesForm() {
    const [addSpecie, adding] = useAddSpeciesMutation()
    const [updateSpecie, updating] = useUpdateSpeciesMutation()
    const navigate = useNavigate()
    const {state} = useLocation()
    const values = {id: 0, ...state?.data}

    const onFinish = (data) => {
        (data.id === 0 ? addSpecie : updateSpecie)(data).unwrap().then(() => {
            TlaSuccess()
            navigate(-1)
        }).catch((error) => {
            // Stay open, so the name can be corrected (e.g. it already exists).
            TlaError(errorMessage(error, 'Species not saved. Try again.'))
        })
    }

    return (
        <TlaModal title={values.id === 0 ? 'New species' : 'Edit species'} width={400}>
            <Form layout={'vertical'} initialValues={values} onFinish={onFinish} requiredMark={false}>
                <Form.Item name={'name'} label={'Name'} rules={[{required: true, message: 'Required'}]}>
                    <Input autoFocus/>
                </Form.Item>
                <Form.Item hidden name={'id'}><Input/></Form.Item>
                <FormActions saving={adding.isLoading || updating.isLoading}/>
            </Form>
        </TlaModal>
    )
}
