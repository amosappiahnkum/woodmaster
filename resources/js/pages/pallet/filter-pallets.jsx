import PropTypes from 'prop-types'
import {DatePicker, Form, Input, Select} from 'antd'
import {LuSearch} from 'react-icons/lu'
import FilterWrapper, {dateRange} from '../../commons/filter/filter-wrapper'
import {thicknesses} from '../../utils'
import {useCommons} from '../../store/session-api'
import {emptyPalletFilter} from '../../store'

const all = {value: 'all', label: 'All'}
const choices = (list, key = 'name') => [all, ...list.map((item) => typeof item === 'object'
    ? {value: item.id, label: item[key]}
    : {value: item, label: item})]

// A select that shows its name inside ("Species: All").
const Choice = ({name, label, options, width = 170}) => (
    <Form.Item name={name}>
        <Select prefix={<span className={'text-muted'}>{label}</span>} options={options} showSearch
                optionFilterProp={'label'} popupMatchSelectWidth={false} style={{width}}/>
    </Form.Item>
)

Choice.propTypes = {name: PropTypes.string, label: PropTypes.string, options: PropTypes.array, width: PropTypes.number}

export default function FilterPallets({filter, onFilter, loading}) {
    const {species, logNumbers, qualities} = useCommons()

    return (
        <FilterWrapper initialValue={{...filter, date: dateRange(filter)}} empty={emptyPalletFilter}
                       onFilter={onFilter} loading={loading}>
            <Form.Item name={'pallet_number'}>
                <Input allowClear placeholder={'Pallet number'} prefix={<LuSearch className={'text-stone-400'}/>}
                       style={{width: 150}}/>
            </Form.Item>
            <Choice name={'log_number'} label={'Log'} options={choices(logNumbers)} width={120}/>
            <Choice name={'species_id'} label={'Species'} options={choices(species)} width={150}/>
            <Choice name={'quality_id'} label={'Quality'} options={choices(qualities)} width={125}/>
            <Choice name={'thickness'} label={'Thickness'} options={choices(thicknesses)} width={155}/>
            <Form.Item name={'date'}>
                <DatePicker.RangePicker style={{width: 220}}/>
            </Form.Item>
        </FilterWrapper>
    )
}

FilterPallets.propTypes = {
    filter: PropTypes.object.isRequired,
    onFilter: PropTypes.func.isRequired,
    loading: PropTypes.bool,
}
