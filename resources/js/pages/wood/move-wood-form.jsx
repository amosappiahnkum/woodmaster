import {useState} from 'react'
import {Form, Input} from 'antd'
import {useLocation, useParams} from 'react-router'
import TlaFormWrapper from '../../commons/tla-form-wrapper'
import TlaSelect from '../../commons/tla/TlaSelect'
import SearchPallet from '../pallet/search-pallet'
import {TlaError} from '../../utils/messages'
import {useGetPalletLogsQuery, useLazyGetPalletSubLogsQuery} from '../../store/pallets-api'
import {useMoveWoodMutation} from '../../store/wood-api'
import {errorMessage} from '../../store/api'

// Move the selected records (or a whole log / sub log) to another pallet.
export default function MoveWoodForm() {
    const {id} = useParams()
    const {state} = useLocation()
    const {data: palletLogs = []} = useGetPalletLogsQuery(id)
    const [getPalletSubLogs, subLogs] = useLazyGetPalletSubLogsQuery()
    const [moveWood] = useMoveWoodMutation()
    const [form] = Form.useForm()
    const [noSubLogs, setNoSubLogs] = useState(true)
    const selected = state?.data?.sub_logs?.length ?? 0

    const loadSubLogs = (logId) => getPalletSubLogs(logId).unwrap().then((list) => {
        form.resetFields(['sub_log'])
        setNoSubLogs(list.length === 0)
    }).catch((error) => TlaError(errorMessage(error, 'Could not load the sub logs')))

    return (
        <TlaFormWrapper customForm={form} initialValues={{id: 0, ...state?.data}} onSubmit={moveWood}
                        formTitle={selected ? `Move ${selected} record${selected > 1 ? 's' : ''}` : 'Move records'}>
            {selected === 0 &&
                <div className={'grid grid-cols-2 gap-3'}>
                    <TlaSelect onChange={loadSubLogs} label={'From log'} name={'pallet_log_id'} required
                               options={palletLogs} optionKey={'log_number'}/>
                    <TlaSelect disabled={noSubLogs || subLogs.isFetching} hasAll label={'Sub log'} name={'sub_log'}
                               required options={subLogs.data ?? []} optionKey={'self'}/>
                </div>}
            <SearchPallet label={'To pallet'}/>
            <Form.Item hidden name={'id'}><Input/></Form.Item>
            <Form.Item hidden name={'sub_logs'}><Input/></Form.Item>
        </TlaFormWrapper>
    )
}
