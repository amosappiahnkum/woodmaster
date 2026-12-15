import PropTypes from 'prop-types'
import {Modal} from 'antd'
import {useNavigate} from 'react-router-dom'

// A dialog route: closing it goes back to the page underneath.
export const TlaModal = ({title, children, width = 520}) => {
    const navigate = useNavigate()

    return (
        <Modal open title={title} width={width} footer={null} onCancel={() => navigate(-1)} destroyOnHidden
               styles={{header: {marginBottom: 20}}}>
            {children}
        </Modal>
    )
}

TlaModal.propTypes = {
    width: PropTypes.any,
    children: PropTypes.any,
    title: PropTypes.any,
}
