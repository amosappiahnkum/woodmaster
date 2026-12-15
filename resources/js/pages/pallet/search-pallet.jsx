import {useRef, useState} from 'react'
import PropTypes from 'prop-types'
import {Form, Select} from 'antd'
import {LuSearch} from 'react-icons/lu'
import {useLazySearchPalletsQuery} from '../../store/pallets-api'

// Pick a pallet by typing part of its number (searched on the server).
export default function SearchPallet({label = 'Pallet'}) {
    const [search, {data = [], isFetching}] = useLazySearchPalletsQuery()
    const [typed, setTyped] = useState('')
    const timer = useRef(null)

    const onSearch = (text) => {
        setTyped(text)
        clearTimeout(timer.current)
        // A failed search simply finds nothing.
        if (text) timer.current = setTimeout(() => search(text).catch(() => null), 300)
    }

    return (
        <Form.Item name={'pallet_id'} label={label} rules={[{required: true, message: `${label} is required`}]}>
            <Select showSearch filterOption={false} onSearch={onSearch} loading={isFetching}
                    placeholder={'Type a pallet number'} suffixIcon={<LuSearch/>}
                    notFoundContent={typed && !isFetching ? 'No pallet found' : null}
                    options={typed ? data.map(({id, pallet_number}) => ({value: id, label: pallet_number})) : []}/>
        </Form.Item>
    )
}

SearchPallet.propTypes = {
    label: PropTypes.string,
}
