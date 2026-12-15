import {useRef} from 'react'
import {Checkbox, Form, Input, InputNumber} from 'antd'
import {useLocation} from 'react-router'
import TlaFormWrapper from '../../commons/tla-form-wrapper'
import {useUpdateWoodMutation} from '../../store/wood-api'

const required = [{required: true, message: 'Required'}]

// Edit one wood record (the pencil in the wood tables). Enter moves to the next box.
export default function WoodEditForm() {
    const {state} = useLocation()
    const [updateWood] = useUpdateWoodMutation()
    const width = useRef(null)
    const sheets = useRef(null)
    const next = (ref) => (e) => e.target.value !== '' && ref.current?.focus({cursor: 'all'})

    return (
        <TlaFormWrapper initialValues={{id: 0, print_barcode: true, parcel: 'NULL', ...state?.data}}
                        onSubmit={updateWood}
                        formTitle={`Edit record ${state?.data?.number ?? ''}`}>
            <div className={'grid grid-cols-3 gap-3'}>
                <Form.Item name={'length'} label={'Length'} rules={required}>
                    <Input autoFocus onPressEnter={next(width)}/>
                </Form.Item>
                <Form.Item name={'width'} label={'Width'} rules={required}>
                    <InputNumber className={'!w-full'} ref={width} onPressEnter={next(sheets)}/>
                </Form.Item>
                <Form.Item name={'sheets'} label={'Sheets'} rules={required}>
                    <InputNumber className={'!w-full'} ref={sheets}/>
                </Form.Item>
            </div>
            <Form.Item name={'print_barcode'} valuePropName={'checked'}>
                <Checkbox>Print a new label</Checkbox>
            </Form.Item>
            <Form.Item hidden name={'id'} rules={required}><Input/></Form.Item>
            <Form.Item hidden name={'pallet_log_id'} rules={required}><Input/></Form.Item>
            <Form.Item hidden name={'sub_log'} rules={required}><Input/></Form.Item>
        </TlaFormWrapper>
    )
}
