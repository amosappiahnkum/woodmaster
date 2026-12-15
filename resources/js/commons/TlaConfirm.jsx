import PropTypes from 'prop-types'
import {Button, Modal, Tooltip} from 'antd'
import {LuTrash2} from 'react-icons/lu'

// Delete button that asks first. `title` names what is deleted ("Pallet", "log L2 ...").
export default function TlaConfirm({title = '', callBack, btnText = '', showIcon = true}) {
    const confirm = () => Modal.confirm({
        title: `Delete ${title}?`,
        content: 'This cannot be undone.',
        okText: 'Delete',
        okButtonProps: {danger: true},
        cancelText: 'Cancel',
        icon: null,
        onOk: callBack,
    })

    const button = (
        <Button danger={Boolean(btnText)} type={btnText ? 'default' : 'text'} size={btnText ? 'middle' : 'small'} onClick={(e) => {
            e.stopPropagation()
            confirm()
        }}
                aria-label={'Delete'} icon={showIcon && <LuTrash2 className={btnText ? '' : 'text-stone-500'}/>}>
            {btnText}
        </Button>
    )
    return btnText ? button : <Tooltip title={'Delete'}>{button}</Tooltip>
}

TlaConfirm.propTypes = {
    title: PropTypes.string,
    btnText: PropTypes.any,
    callBack: PropTypes.func,
    showIcon: PropTypes.bool,
}
