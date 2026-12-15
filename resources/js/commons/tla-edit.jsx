import PropTypes from 'prop-types'
import {Button, Tooltip} from 'antd'
import {Link, useLocation} from 'react-router-dom'
import {LuPencil} from 'react-icons/lu'

// Opens an edit dialog with `data` filled in. With `text`: a labelled button; else an icon.
export default function TlaEdit({link, data, text = ''}) {
    const location = useLocation()
    const button = text
        ? <Button icon={<LuPencil/>}>{text}</Button>
        : <Button type={'text'} size={'small'} aria-label={'Edit'} icon={<LuPencil className={'text-stone-500'}/>}/>

    return (
        <Link to={link} state={{background: location, data}} onClick={(e) => e.stopPropagation()}>
            {text ? button : <Tooltip title={'Edit'}>{button}</Tooltip>}
        </Link>
    )
}

TlaEdit.propTypes = {
    text: PropTypes.string,
    icon: PropTypes.bool,
    data: PropTypes.object.isRequired,
    link: PropTypes.string.isRequired,
}
