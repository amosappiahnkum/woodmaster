import {DatePicker, Form, Input, Select} from 'antd'
import {useLocation, useNavigate} from 'react-router'
import dayjs from 'dayjs'
import {TlaError, TlaSuccess} from '../../utils/messages'
import {TlaModal} from '../../commons/pop-ups/tla-modal'
import FormActions from '../../commons/form-actions'
import {thicknesses} from '../../utils'
import {useCommons} from '../../store/session-api'
import {useAddPalletMutation, useUpdatePalletMutation} from '../../store/pallets-api'
import {errorMessage} from '../../store/api'

const required = [{required: true, message: 'Required'}]
const choices = (list) => list.map(({id, name}) => ({value: id, label: name}))

// New pallet (with its first log), or edit one. Saving opens the pallet.
export default function PalletForm() {
    const {species, qualities} = useCommons()
    const [addPallet, adding] = useAddPalletMutation()
    const [updatePallet, updating] = useUpdatePalletMutation()
    const navigate = useNavigate()
    const {state} = useLocation()
    const editing = Boolean(state?.data?.id)

    const values = {
        id: 0,
        pallet_number: null,
        ...state?.data,
        custom_created_date: editing ? dayjs(state.data.custom_created_date) : null,
    }

    const onFinish = (data) => {
        (data.id === 0 ? addPallet : updatePallet)(data).unwrap().then((pallet) => {
            TlaSuccess()
            navigate(`/app/pallets/${pallet.id}/details`)
        }).catch((error) => {
            TlaError(errorMessage(error, 'Pallet not saved. Try again.'))
        })
    }

    return (
        <TlaModal title={editing ? `Edit pallet ${state.data.pallet_number}` : 'New pallet'} width={520}>
            <Form layout={'vertical'} initialValues={values} onFinish={onFinish} requiredMark={false}>
                <div className={'grid grid-cols-2 gap-x-3'}>
                    <Form.Item name={'pallet_number'} label={'Pallet number'} rules={required}
                               className={editing ? '' : 'col-span-2'}>
                        <Input autoFocus/>
                    </Form.Item>
                    {editing &&
                        <Form.Item name={'custom_created_date'} label={'Date'} rules={required}>
                            <DatePicker className={'!w-full'}/>
                        </Form.Item>}
                    <Form.Item name={'log'} label={editing ? 'Latest log' : 'First log'} rules={required}>
                        <Input/>
                    </Form.Item>
                    <Form.Item name={'thickness'} label={'Thickness'} rules={required}>
                        <Select showSearch options={choices(thicknesses)}/>
                    </Form.Item>
                    <Form.Item name={'quality_id'} label={'Quality'} rules={required}>
                        <Select showSearch optionFilterProp={'label'} options={choices(qualities)}/>
                    </Form.Item>
                    <Form.Item name={'species_id'} label={'Species'} rules={required}>
                        <Select showSearch optionFilterProp={'label'} options={choices(species)}/>
                    </Form.Item>
                </div>
                <Form.Item hidden name={'id'}><Input/></Form.Item>
                <FormActions saving={adding.isLoading || updating.isLoading}
                             saveText={editing ? 'Save changes' : 'Create pallet'}/>
            </Form>
        </TlaModal>
    )
}
