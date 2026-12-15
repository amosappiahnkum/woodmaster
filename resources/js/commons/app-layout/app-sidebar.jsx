import {useState} from 'react'
import PropTypes from 'prop-types'
import {Button, Drawer, Tooltip} from 'antd'
import {NavLink, useLocation} from 'react-router-dom'
import {LuLayoutDashboard, LuLayers, LuLogOut, LuMenu, LuPlus, LuTrees} from 'react-icons/lu'
import {logout, useMe} from '../../store/session-api'
import {TlaError} from '../../utils/messages'
import {getInitials} from '../../utils'
import Logo from '../../assets/img/app-logo.png'

// `permissions`: shown when the user has any of them (empty: everyone).
const sections = [
    {items: [{title: 'Overview', link: '/', icon: LuLayoutDashboard, permissions: []}]},
    {
        title: 'Pallets', items: [
            {title: 'All pallets', link: '/app/pallets', icon: LuLayers, permissions: ['view-pallet']},
            {title: 'New pallet', link: '/app/pallets/form', icon: LuPlus, modal: true, permissions: ['add-pallet']},
        ]
    },
    {
        title: 'Species', items: [
            {title: 'All species', link: '/app/species', icon: LuTrees, permissions: ['view-pallet']},
            {title: 'New species', link: '/app/species/form', icon: LuPlus, modal: true, permissions: ['add-pallet']},
        ]
    },
]

function NavItem({item, onNavigate}) {
    const location = useLocation()
    const Icon = item.icon
    // The pallets list stays marked while a pallet is open.
    const current = !item.modal && (item.link === '/'
        ? ['/', '/home'].includes(location.pathname)
        : location.pathname.startsWith(item.link))

    return (
        <NavLink to={item.link} onClick={onNavigate}
                 state={item.modal ? {background: location} : undefined}
                 className={`flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13.5px] transition-colors ${
                     current ? 'bg-accent-soft font-medium text-accent' : 'text-stone-600 hover:bg-stone-100 hover:text-ink'}`}>
            <Icon className={'size-4 shrink-0'} strokeWidth={current ? 2.2 : 1.8}/>
            {item.title}
        </NavLink>
    )
}

NavItem.propTypes = {item: PropTypes.object.isRequired, onNavigate: PropTypes.func}

function SidebarContent({onNavigate}) {
    const {user, permissions} = useMe()
    const [leaving, setLeaving] = useState(false)
    const allowed = (item) => item.permissions.length === 0 || permissions.some((p) => item.permissions.includes(p))

    const signOut = () => {
        setLeaving(true)
        logout()
            .then(() => window.location.replace('/login'))
            .catch(() => {
                setLeaving(false)
                TlaError('Could not log out. Check the network connection and try again.')
            })
    }

    return (
        <div className={'flex h-full flex-col'}>
            <div className={'px-5 pt-5 pb-6'}>
                <img src={Logo} alt={'WoodMaster'} className={'h-7 w-auto'}/>
            </div>
            <nav className={'flex-1 space-y-5 px-3'}>
                {sections.map((section, index) => {
                    const items = section.items.filter(allowed)
                    return items.length > 0 && (
                        <div key={index}>
                            {section.title &&
                                <p className={'mb-1 px-2.5 text-[11px] font-medium tracking-wide text-stone-400 uppercase'}>{section.title}</p>}
                            <div className={'space-y-0.5'}>
                                {items.map((item) => <NavItem key={item.link} item={item} onNavigate={onNavigate}/>)}
                            </div>
                        </div>
                    )
                })}
            </nav>
            <div className={'flex items-center gap-2.5 border-t border-line px-4 py-3'}>
                <span className={'grid size-8 shrink-0 place-items-center rounded-full bg-stone-200 text-xs font-semibold text-stone-700'}>
                    {getInitials(user.name)}
                </span>
                <span className={'min-w-0 flex-1 truncate text-[13px] font-medium'}>{user.name}</span>
                <Tooltip title={'Log out'}>
                    <Button type={'text'} size={'small'} aria-label={'Log out'} loading={leaving} onClick={signOut}
                            icon={<LuLogOut className={'size-4 text-stone-500'}/>}/>
                </Tooltip>
            </div>
        </div>
    )
}

SidebarContent.propTypes = {onNavigate: PropTypes.func}

// Fixed on the left on wide screens; behind a menu button on small ones.
export default function AppSidebar() {
    const [open, setOpen] = useState(false)

    return (
        <>
            <aside className={'sticky top-0 hidden h-screen w-56 shrink-0 border-r border-line bg-white md:block'}>
                <SidebarContent/>
            </aside>
            <div className={'sticky top-0 z-20 flex items-center justify-between border-b border-line bg-white px-4 py-2.5 md:hidden'}>
                <img src={Logo} alt={'WoodMaster'} className={'h-6 w-auto'}/>
                <Button type={'text'} aria-label={'Menu'} icon={<LuMenu className={'size-5'}/>} onClick={() => setOpen(true)}/>
            </div>
            <Drawer open={open} onClose={() => setOpen(false)} placement={'left'} size={240} closable={false}
                    styles={{body: {padding: 0}}}>
                <SidebarContent onNavigate={() => setOpen(false)}/>
            </Drawer>
        </>
    )
}
