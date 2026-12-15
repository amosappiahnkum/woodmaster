import {useState} from 'react'
import PropTypes from 'prop-types'
import {Button} from 'antd'
import {LuFileSpreadsheet, LuPrinter} from 'react-icons/lu'
import {TlaError} from '../../utils/messages'
import {downloadPalletReport} from '../../store/wood-api'

// The pallet's report as an Excel file, or printed (PDF).
export default function ReportButtons({id, palletNumber, empty}) {
    const [making, setMaking] = useState(null)

    const make = (excel) => {
        setMaking(excel ? 'excel' : 'print')
        downloadPalletReport(id, palletNumber, excel)
            .catch(() => TlaError('The report could not be made. Try again.'))
            .finally(() => setMaking(null))
    }

    return (
        <>
            <Button disabled={empty || making === 'print'} loading={making === 'excel'} onClick={() => make(true)}
                    icon={<LuFileSpreadsheet/>}>Excel</Button>
            <Button disabled={empty || making === 'excel'} loading={making === 'print'} onClick={() => make(false)}
                    icon={<LuPrinter/>}>Print report</Button>
        </>
    )
}

ReportButtons.propTypes = {
    id: PropTypes.any.isRequired,
    palletNumber: PropTypes.any,
    empty: PropTypes.bool,
}
