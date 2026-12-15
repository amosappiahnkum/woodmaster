import PropTypes from 'prop-types'
import {Button, DatePicker, Form} from "antd";
import dayjs from "dayjs";
import TlaSelect from "../../commons/tla/TlaSelect";
import {dateRange} from "../../commons/filter/filter-wrapper";

export const noWoodFilter = {pallet_log_id: 'all', startDate: null, endDate: null}

const dateFormat = 'YYYY-MM-DD'

// Log and date filter for a pallet's wood list. The list shows the loading.
export default function FilterWoods({value, logs, onFilter, loading}) {
    const submit = ({pallet_log_id, date}) => onFilter({
        pallet_log_id: pallet_log_id ?? 'all',
        startDate: date?.length ? dayjs(date[0]).format(dateFormat) : null,
        endDate: date?.length ? dayjs(date[1]).format(dateFormat) : null,
    })

    return (
        <Form initialValues={{...value, date: dateRange(value)}} layout={'vertical'} onFinish={submit}>
            <div className={'flex flex-wrap items-center gap-2'}>
                <div className={'min-w-[100px]'}>
                    <TlaSelect
                        hasAll name={'pallet_log_id'}
                        optionKey={'log_number'}
                        options={logs}
                        label={'Log Number'}/>
                </div>
                <div>
                    <Form.Item className={'max-w-[250px]'} label={'Date'} name={'date'}>
                        <DatePicker.RangePicker size={'large'}/>
                    </Form.Item>
                </div>
                <div>
                    <Form.Item label={'-'}>
                        <Button loading={loading} size={'large'} htmlType={'submit'}>Filter</Button>
                    </Form.Item>
                </div>
            </div>
        </Form>
    )
}

FilterWoods.propTypes = {
    value: PropTypes.object.isRequired,
    logs: PropTypes.array.isRequired,
    onFilter: PropTypes.func.isRequired,
    loading: PropTypes.bool,
}
