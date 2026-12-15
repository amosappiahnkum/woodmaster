import {Affix, Layout} from 'antd'
import {FiHome, FiPlus} from "react-icons/fi";
import {SidebarMenus} from "../../utils/side-bar-menu";
import MenuHelper from "../menu-helper";
import SideProfile from "./side-profile";
import {BsStack} from "react-icons/bs";
import {GiDeadWood} from "react-icons/gi";

export default function AppSidebar() {
    return (
        <Affix offsetTop={65}>
            <Layout.Sider
                theme={'light'}
                style={{background: '#fff', height: '100vh'}}>
                <div align={'center'}>
                    <SideProfile size={50}/>
                </div>
                <MenuHelper icons={{
                    home: <FiHome/>,
                    pallet: <BsStack/>,
                    add: <FiPlus/>,
                    species: <GiDeadWood/>
                }} menus={SidebarMenus} direction={'inline'}/>
            </Layout.Sider>
        </Affix>
    )
}

