import {Form} from 'antd'
import PropTypes from 'prop-types'
import {useLazySearchPalletsQuery} from "../../store/pallets-api";
import SearchItems from "../../components/commons/form/search";
import { withDefaults } from '../../utils/index'

export default function SearchPallet(props) {
    props = withDefaults(props, defaultProps)
    const {form, label} = props
    const [searchPallets] = useLazySearchPalletsQuery()
    // SearchItems expects {data}; a failed search simply finds nothing.
    const getPallets = (text) => searchPallets(text).unwrap()
        .then((data) => ({data}))
        .catch(() => ({data: []}))
    return (
        <Form.Item
            name="pallet_id"
            label={label}
            rules={[
                {
                    required: true,
                    message: `${label} is Required`,
                },
            ]}>
            <SearchItems search={getPallets} displayField={'pallet_number'}
                         text={'Pallet Number'}
                         onChangeCallback={({id}) => {
                             form.setFieldsValue({
                                 pallet_id: id
                             })
                         }}/>
        </Form.Item>
    )
}

const defaultProps = {
    label: 'Pallet'
}

SearchPallet.propTypes = {
    form: PropTypes.any.isRequired,
    label: PropTypes.string,
}

