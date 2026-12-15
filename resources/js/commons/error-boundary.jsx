import {Component} from 'react'
import PropTypes from 'prop-types'
import {Button, Result} from 'antd'

/**
 * If a screen fails to draw (unexpected data, a bug), show a short message with a
 * reload button instead of a blank page. Details go to the browser console only.
 */
export default class ErrorBoundary extends Component {
    state = {failed: false}

    static getDerivedStateFromError() {
        return {failed: true}
    }

    componentDidCatch(error, info) {
        console.error(error, info?.componentStack)
    }

    render() {
        if (!this.state.failed) {
            return this.props.children
        }
        return (
            <Result
                status={'warning'}
                title={'This page could not be shown.'}
                subTitle={'Reload the page to try again. If it keeps happening, tell the administrator.'}
                extra={<Button type={'primary'} onClick={() => window.location.reload()}>Reload</Button>}/>
        )
    }
}

ErrorBoundary.propTypes = {
    children: PropTypes.node,
}
