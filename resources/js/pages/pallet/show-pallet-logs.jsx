import {Button} from 'antd'
import {useLocation, useNavigate} from 'react-router'
import {TlaModal} from '../../commons/pop-ups/tla-modal'

// The log numbers of a pallet (from the pallets list).
export default function ShowPalletLogs() {
    const {state} = useLocation()
    const navigate = useNavigate()
    const logs = state?.data ?? []

    return (
        <TlaModal title={`Logs (${logs.length})`} width={420}>
            {logs.length === 0
                ? <p className={'text-muted'}>This pallet has no logs.</p>
                : <div className={'flex flex-wrap gap-1.5'}>
                    {logs.map((item) => (
                        <span key={item.id} className={'tabular rounded border border-line bg-stone-50 px-2 py-0.5 text-[13px]'}>
                            {item.log_number}
                        </span>
                    ))}
                </div>}
            <div className={'mt-6 flex justify-end'}>
                <Button onClick={() => navigate(-1)}>Close</Button>
            </div>
        </TlaModal>
    )
}
