import {Space} from "antd";
import {useParams} from "react-router";
import {useGetPalletQuery} from "../../store/pallets-api";

// The pallet's totals, from the copy the pallet page loaded (no extra request).
export default function TotalSquareMeter() {
    const {id} = useParams()
    const {data: pallet} = useGetPalletQuery(id)

    return (
        <Space>
            <p><span className={'font-bold'}>Total Bundle:</span> {pallet?.wood_count}</p> |
            <p><span className={'font-bold'}>Total Sheets:</span> {pallet?.total_sheets}</p> |
            <p><span className={'font-bold'}>Square Meter:</span> {Number(pallet?.square_meter ?? 0).toFixed(2)}</p>
        </Space>
    )
}

