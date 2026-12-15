import PropTypes from 'prop-types'
import {Link} from 'react-router-dom'
import {LuChevronLeft} from 'react-icons/lu'

// Top of every screen: optional way back, title, a line under it, and its actions.
export default function PageHeader({title, description, back, actions}) {
    return (
        <header className={'mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3'}>
            <div className={'min-w-0'}>
                {back &&
                    <Link to={back.link} className={'mb-1.5 inline-flex items-center gap-0.5 text-[13px] text-muted hover:text-ink'}>
                        <LuChevronLeft className={'size-4'}/>{back.title}
                    </Link>}
                <h1 className={'text-[22px] leading-tight font-semibold tracking-tight'}>{title}</h1>
                {description && <div className={'mt-1 text-[13.5px] text-muted'}>{description}</div>}
            </div>
            {actions && <div className={'flex flex-wrap items-center gap-2'}>{actions}</div>}
        </header>
    )
}

PageHeader.propTypes = {
    title: PropTypes.node.isRequired,
    description: PropTypes.node,
    back: PropTypes.shape({link: PropTypes.string, title: PropTypes.string}),
    actions: PropTypes.node,
}
