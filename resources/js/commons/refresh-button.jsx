import PropTypes from 'prop-types'
import {Button} from 'antd'
import {FiRefreshCw} from 'react-icons/fi'

// Reloads a screen's data from the server (e.g. after changes on another computer).
export default function RefreshButton({onClick, loading}) {
    return (
        <Button title={'Refresh'} onClick={onClick} loading={loading} icon={<FiRefreshCw/>}>
            Refresh
        </Button>
    )
}

RefreshButton.propTypes = {
    onClick: PropTypes.func.isRequired,
    loading: PropTypes.bool,
}
