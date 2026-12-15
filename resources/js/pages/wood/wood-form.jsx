import {useEffect, useRef, useState} from 'react'
import PropTypes from 'prop-types'
import {Button, Checkbox, Form, Input, InputNumber, Select} from 'antd'
import {TlaError, TlaSuccess, TlaWarning} from '../../utils/messages'
import {useAddWoodMutation} from '../../store/wood-api'
import {errorMessage} from '../../store/api'

const number = [{required: true, message: 'Required'}]

/**
 * The entry row: log and sub log (kept between records), then length, width, sheets.
 * Enter saves once all three are filled, and otherwise moves on to the next box. Width and
 * sheets stay filled after a save (as before), so a record of the same size only needs its
 * length and Enter. Length is selected again after each save.
 */
export default function WoodForm(props) {
    const {id, logs, logsLoading, logId, onLogChange, subLog, subLogMissing, onSubLogChange, onSubLogMissing} = props
    const [saving, setSaving] = useState(false)
    const [addWood] = useAddWoodMutation()
    const length = useRef(null)
    const width = useRef(null)
    const sheets = useRef(null)
    const next = (ref) => (e) => e.target.value !== '' && ref.current?.focus({cursor: 'all'})

    useEffect(() => length.current?.focus({cursor: 'all'}), [])

    const submit = (values) => {
        // Enter pressed again while the previous record is still saving.
        if (saving) return

        if (logsLoading || !logId) {
            TlaError('This pallet has no log selected yet. Choose a log first.')
            return
        }
        if (!subLog.trim()) {
            onSubLogMissing()
            TlaError('Enter a sub log first.')
            return
        }

        setSaving(true)
        const formData = new FormData()
        for (const key in values) {
            if (Object.prototype.hasOwnProperty.call(values, key)) {
                formData.append(key, values[key])
            }
        }
        formData.append('pallet_log_id', logId)
        formData.append('sub_log', subLog.trim())

        addWood({palletId: id, formData}).unwrap().then((record) => {
            setSaving(false)
            length.current?.focus({cursor: 'all'})
            if (record.print_error) {
                TlaWarning(`Record saved, but the label was not printed: ${record.print_error}`)
            } else {
                TlaSuccess()
            }
        }).catch((error) => {
            setSaving(false)
            TlaError(errorMessage(error, 'Record not saved. Try again.'))
        })
    }

    return (
        <section className={'rounded-lg border border-line bg-white px-4 pt-3.5'}>
            <div className={'mb-3 flex items-center justify-between'}>
                <h2 className={'text-[14px] font-semibold'}>Add a record</h2>
            </div>
            <Form onFinish={submit} initialValues={{id: 0, print_barcode: true}} layout={'vertical'}
                  requiredMark={false} size={'large'}>
                <div className={'flex flex-wrap items-start gap-x-3'}>
                    <Form.Item label={'Log'}>
                        <Select value={logId} onChange={onLogChange} loading={logsLoading} style={{width: 110}}
                                options={logs.map(({id: value, log_number}) => ({value, label: log_number}))}/>
                    </Form.Item>
                    <Form.Item label={'Sub log'} validateStatus={subLogMissing ? 'error' : undefined}
                               help={subLogMissing ? 'Enter a sub log' : undefined}>
                        <Input id={'sub-log'} value={subLog} style={{width: 100}}
                               onChange={(e) => onSubLogChange(e.target.value)}/>
                    </Form.Item>
                    <div className={'mx-1 hidden h-[66px] w-px bg-line sm:block'}/>
                    <Form.Item name={'length'} label={'Length'}
                               rules={[...number, {pattern: /^\s*\d+(\.\d+)?\s*$/, message: 'Enter a number'}]}>
                        <Input ref={length} onPressEnter={next(width)} style={{width: 100}}/>
                    </Form.Item>
                    <Form.Item name={'width'} label={'Width'} rules={number}>
                        <InputNumber ref={width} onPressEnter={next(sheets)} style={{width: 100}}/>
                    </Form.Item>
                    <Form.Item name={'sheets'} label={'Sheets'} rules={number}>
                        <InputNumber ref={sheets} style={{width: 100}}/>
                    </Form.Item>
                    <Form.Item label={' '}>
                        <div className={'flex items-center gap-4'}>
                            <Button type={'primary'} htmlType={'submit'} loading={saving}>Save</Button>
                            <Form.Item noStyle name={'print_barcode'} valuePropName={'checked'}>
                                <Checkbox>Print label</Checkbox>
                            </Form.Item>
                        </div>
                    </Form.Item>
                    <Form.Item hidden name={'id'}><Input/></Form.Item>
                </div>
            </Form>
        </section>
    )
}

WoodForm.propTypes = {
    id: PropTypes.any.isRequired,
    logs: PropTypes.array.isRequired,
    logsLoading: PropTypes.bool,
    logId: PropTypes.number,
    onLogChange: PropTypes.func.isRequired,
    subLog: PropTypes.string.isRequired,
    subLogMissing: PropTypes.bool,
    onSubLogChange: PropTypes.func.isRequired,
    onSubLogMissing: PropTypes.func.isRequired,
}
