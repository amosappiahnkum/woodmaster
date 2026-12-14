import React from 'react'
import PropTypes from 'prop-types'
import { Avatar, Image } from 'antd'
import { getInitials } from '../utils'
import { withDefaults } from '../utils/index'

export default function TlaImage(props) {
    const {src, size, name, preview} = withDefaults(props, defaultProps)
    return (
        <>
            {
                // No picture (null or ''): show initials. antd 6 would try to load '' as an image.
                !src
                    ? <Avatar className={ 'bg-primary-500 border border-white' } size={ size }>
                        { getInitials(name) }
                    </Avatar>
                    : <Avatar className={ 'bg-primary-500' } size={ size }
                              src={ preview ? <Image src={ src }/> : src }>
                        { getInitials(name) }
                    </Avatar>
            }
        </>
    )
}

TlaImage.propTypes = {
    src: PropTypes.string,
    size: PropTypes.number,
    name: PropTypes.string.isRequired,
    preview: PropTypes.bool
}
const defaultProps = {
    size: 120,
    src: null,
    preview: false,
    name: 'Default User'
}
