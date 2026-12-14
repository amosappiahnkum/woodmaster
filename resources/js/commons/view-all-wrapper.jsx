import React from 'react'
import PropTypes from 'prop-types'
import { Empty, Spin } from 'antd'
import { withDefaults } from '../utils/index'

function ViewAllWrapper (props) {
    props = withDefaults(props, defaultProps)
    const {loading, children, noData} = props
    return (
        noData ? <Empty/> :
            <Spin description={'Please Wait'} spinning={loading}>
                {!loading && children}
            </Spin>
    )
}

const defaultProps = {
    noData: true
}

ViewAllWrapper.propTypes = {
    children: PropTypes.any,
    loading: PropTypes.bool,
    noData: PropTypes.bool,
}



export default ViewAllWrapper
