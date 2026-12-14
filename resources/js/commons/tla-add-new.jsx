import React from "react";
import { connect } from 'react-redux'
import { Link, useLocation } from 'react-router-dom'
import PropTypes from 'prop-types'
import { withDefaults } from '../utils/index'

function TlaAddNew(props) {
    const {modal, link, children, data} = withDefaults(props, defaultProps)
    const location = useLocation()
    return (
        <Link
            style={{ textDecoration: 'none !important'}}
            className={ '!no-underline' }
            to={ link } state={ {background: modal ? location : null, data} }>
            { children }
        </Link>
    )
}

const defaultProps = {
    modal: true
}

TlaAddNew.propTypes = {
    children: PropTypes.node,
    data: PropTypes.oneOfType([
        PropTypes.object,
        PropTypes.array
    ]),
    link: PropTypes.string.isRequired,
    modal: PropTypes.bool,
}

export default connect()(TlaAddNew)
