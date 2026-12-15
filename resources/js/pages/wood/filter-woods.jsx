import PropTypes from 'prop-types'
import {DatePicker, Form, Select} from 'antd'
import FilterWrapper, {dateRange} from '../../commons/filter/filter-wrapper'

export const noWoodFilter = {pallet_log_id: 'all', startDate: null, endDate: null}

// Log and date filter for a pallet's wood list. The list shows the loading.
export default function FilterWoods({value, logs, onFilter, loading}) {
    return (
        <FilterWrapper initialValue={{...value, date: dateRange(value)}} empty={noWoodFilter}
                       onFilter={(values) => onFilter({...values, pallet_log_id: values.pallet_log_id ?? 'all'})}
                       loading={loading}>
            <Form.Item name={'pallet_log_id'}>
                <Select prefix={<span className={'text-muted'}>Log</span>} style={{width: 140}} showSearch
                        optionFilterProp={'label'} popupMatchSelectWidth={false}
                        options={[{value: 'all', label: 'All'}, ...logs.map(({id, log_number}) => ({value: id, label: log_number}))]}/>
            </Form.Item>
            <Form.Item name={'date'}>
                <DatePicker.RangePicker style={{width: 250}}/>
            </Form.Item>
        </FilterWrapper>
    )
}

FilterWoods.propTypes = {
    value: PropTypes.object.isRequired,
    logs: PropTypes.array.isRequired,
    onFilter: PropTypes.func.isRequired,
    loading: PropTypes.bool,
}
