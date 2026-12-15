import {Button} from 'antd'
import {Link} from 'react-router-dom'

export default function NotFound() {
    return (
        <div className={'py-24 text-center'}>
            <p className={'text-sm text-muted'}>404</p>
            <h1 className={'mt-1 text-xl font-semibold'}>This page does not exist</h1>
            <p className={'mt-2 text-muted'}>The link may be old, or the address was mistyped.</p>
            <Link to={'/'}><Button className={'mt-6'}>Go to the overview</Button></Link>
        </div>
    )
}
