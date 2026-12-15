import { Affix, Dropdown, Space, Spin } from 'antd'
import { useState } from 'react'
import { FiChevronDown, FiInfo, FiLogOut } from "react-icons/fi";
import { Link } from "react-router-dom";
import { logout, useMe } from '../../store/session-api'
import { TlaError } from "../../utils/messages";
import Logo from '../../assets/img/app-logo.png'

export default function AppHeader() {
    const {user} = useMe()
    const [loading, setLoading] = useState(false)
    const handleLogout = () => {
        setLoading(true)
        logout()
            .then(() => window.location.replace('/login'))
            .catch(() => {
                setLoading(false)
                TlaError('Could not log out. Check the network connection and try again.')
            })
    }
    const items = [
        {
            key: '2',
            label: (
                <Link to={ `/employees/${ user.employee_id }/${ user.name }` }>My Info</Link>
            ),
            icon: <FiInfo/>
        },
        {
            key: '4',
            label: <p title={ 'Logout' } onClick={ () => handleLogout() }>Logout</p>,
            icon: <FiLogOut/>
        },
    ];

    return (
        <Affix offsetTop={ 1 }>
            <div className={ 'bg-white h-[60px] px-12 flex items-center justify-between' }>
                <div>
                    <img width={ 150 } src={ Logo } alt="WoodMaster"/>
                </div>
                <div>

                </div>
                <div>
                    <Spin spinning={ loading }>
                        <Dropdown
                            menu={ {items} }>
                            <a onClick={ (e) => e.preventDefault() }>
                                <Space>
                                    Hi { user.name }
                                    <FiChevronDown/>
                                </Space>
                            </a>
                        </Dropdown>
                    </Spin>
                </div>
            </div>
        </Affix>
    )
}

