import PropTypes from 'prop-types'
import {Button} from 'antd'
import {useNavigate} from 'react-router-dom'

// Cancel / Save at the bottom of a dialog form.
export default function FormActions({saving, saveText = 'Save', cancelText = 'Cancel'}) {
    const navigate = useNavigate()
    return (
        <div className={'mt-2 flex justify-end gap-2 border-t border-line pt-4'}>
            <Button onClick={() => navigate(-1)}>{cancelText}</Button>
            <Button type={'primary'} htmlType={'submit'} loading={saving}>{saveText}</Button>
        </div>
    )
}

FormActions.propTypes = {
    saving: PropTypes.bool,
    saveText: PropTypes.string,
    cancelText: PropTypes.string,
}
