import PropTypes from 'prop-types'
import {Form, Select} from 'antd'

/**
 * Select in a form. `optionKey`: the field shown ('self' for a plain list of strings);
 * the value is the option's id. `hasAll` adds "All" (value 'all') for filters.
 */
export default function TlaSelect({options = [], optionKey, label, name, required = false, hasAll = false, onChange, disabled, size}) {
    const items = options.map((option) => optionKey === 'self'
        ? {value: option, label: option}
        : {value: parseInt(option.id), label: option[optionKey]})

    return (
        <Form.Item label={label} name={name} rules={[{required, message: 'Required'}]}>
            <Select size={size} disabled={disabled} onChange={onChange} placeholder={'Select'} showSearch
                    optionFilterProp={'label'}
                    options={hasAll ? [{value: 'all', label: 'All'}, ...items] : items}/>
        </Form.Item>
    )
}

TlaSelect.propTypes = {
    label: PropTypes.string,
    hasAll: PropTypes.bool,
    optionKey: PropTypes.string,
    required: PropTypes.bool,
    name: PropTypes.string,
    onChange: PropTypes.func,
    disabled: PropTypes.bool,
    options: PropTypes.array,
    size: PropTypes.string,
}
