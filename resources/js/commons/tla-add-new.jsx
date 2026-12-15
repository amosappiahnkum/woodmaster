import PropTypes from 'prop-types'
import {Link, useLocation} from 'react-router-dom'

// Link that opens a dialog over the current page, passing `data` to it.
export default function TlaAddNew({modal = true, link, children, data}) {
    const location = useLocation()
    return (
        <Link to={link} state={{background: modal ? location : null, data}} onClick={(e) => e.stopPropagation()}>
            {children}
        </Link>
    )
}

TlaAddNew.propTypes = {
    children: PropTypes.node,
    data: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
    link: PropTypes.string.isRequired,
    modal: PropTypes.bool,
}
