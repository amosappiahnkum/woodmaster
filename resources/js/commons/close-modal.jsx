import React from 'react'
import {Button} from 'antd'
import {useNavigate} from "react-router-dom";
import PropTypes from "prop-types";
import { withDefaults } from '../utils/index'

function CloseModal(props) {
    const {btnText} = withDefaults(props, defaultProps)
    const navigate = useNavigate()
    return (
        <Button size={'large'} block onClick={() => navigate(-1)}>
            {btnText}
        </Button>
    )
}

const defaultProps = {
    btnText: 'Cancel'
}

CloseModal.propTypes = {
    btnText: PropTypes.string
}

export default CloseModal
