import {Checkbox, Form, Input} from 'antd'
import {useLocation, useParams} from 'react-router'
import TlaFormWrapper from '../../commons/tla-form-wrapper'
import TlaSelect from '../../commons/tla/TlaSelect'
import {useGetPalletLogsQuery} from '../../store/pallets-api'
import {useEditWoodLogMutation} from '../../store/wood-api'

// Put the selected records under another log of the pallet, or a new one.
export default function EditWoodLogForm() {
    const {id} = useParams()
    const {state} = useLocation()
    const {data: palletLogs = []} = useGetPalletLogsQuery(id)
    const [editLog] = useEditWoodLogMutation()
    const [form] = Form.useForm()
    const createNew = Form.useWatch('create_new', form)

    return (
        <TlaFormWrapper customForm={form} width={380} onSubmit={editLog} formTitle={'Change log number'}
                        initialValues={{id: 0, create_new: false, ...state?.data}}>
            {createNew
                ? <Form.Item rules={[{required: true, message: 'Required'}]} label={'New log number'} name={'log_number'}>
                    <Input autoFocus/>
                </Form.Item>
                : <TlaSelect label={'Log number'} name={'pallet_log_id'} required options={palletLogs} optionKey={'log_number'}/>}
            <Form.Item name={'create_new'} valuePropName={'checked'}>
                <Checkbox>Create a new log</Checkbox>
            </Form.Item>
            <Form.Item hidden name={'id'}><Input/></Form.Item>
            <Form.Item hidden name={'pallet_id'}><Input/></Form.Item>
            <Form.Item hidden name={'sub_logs'}><Input/></Form.Item>
        </TlaFormWrapper>
    )
}
