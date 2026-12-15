import PropTypes from 'prop-types'
import {Alert, Button} from 'antd'
import {errorMessage} from '../store/api'

// Loading failed, with a way to try again. Shown above what was loaded before (a failed
// refresh keeps the last data on screen), or alone when nothing loaded yet.
export default function LoadError({error, what, onRetry, retrying}) {
    return (
        <Alert
            type={'error'}
            showIcon
            className={'!mb-4'}
            title={`Could not load ${what}.`}
            description={errorMessage(error, 'The server had a problem. Try again in a moment.')}
            action={onRetry && <Button size={'small'} onClick={onRetry} loading={retrying}>Try again</Button>}/>
    )
}

LoadError.propTypes = {
    error: PropTypes.any,
    what: PropTypes.string.isRequired,
    onRetry: PropTypes.func,
    retrying: PropTypes.bool,
}
