import React from 'react'
import PropTypes from 'prop-types'
import {Card} from 'antd'
import { withDefaults } from '../utils/index'

export default function PageInner (props) {
    props = withDefaults(props, defaultProps)
    const { children, title } = props
    return (
        <Card title={title}>
            {children}
        </Card>
    )
}
const defaultProps = {
    title: ''
}

PageInner.propTypes = {
    children: PropTypes.any,
    title: PropTypes.any
}
