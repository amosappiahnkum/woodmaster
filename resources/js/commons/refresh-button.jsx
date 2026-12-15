import PropTypes from 'prop-types'
import {Button, Tooltip} from 'antd'
import {LuRefreshCw} from 'react-icons/lu'

// Reloads a screen's data from the server (e.g. after changes on another computer).
export default function RefreshButton({onClick, loading}) {
    return (
        <Tooltip title={'Reload from the server'}>
            <Button onClick={onClick} disabled={loading} icon={<LuRefreshCw className={loading ? 'animate-spin' : ''}/>}>
                Refresh
            </Button>
        </Tooltip>
    )
}

RefreshButton.propTypes = {
    onClick: PropTypes.func.isRequired,
    loading: PropTypes.bool,
}
