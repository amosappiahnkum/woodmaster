import PropTypes from 'prop-types'

const format = new Intl.NumberFormat()

// A row of totals in one bordered strip, e.g. records / sheets / square metres.
export default function Figures({items, loading}) {
    return (
        <dl className={'grid grid-cols-2 overflow-hidden rounded-lg border border-line bg-white sm:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]'}>
            {items.map(({label, value, unit}) => (
                <div key={label} className={'-mt-px -ml-px border-t border-l border-line px-5 py-4'}>
                    <dt className={'text-[12.5px] text-muted'}>{label}</dt>
                    <dd className={`tabular mt-1 text-[22px] font-semibold tracking-tight ${loading ? 'text-stone-300' : ''}`}>
                        {value === undefined || value === null ? '–' : format.format(value)}
                        {unit && <span className={'ml-1 text-sm font-normal text-muted'}>{unit}</span>}
                    </dd>
                </div>
            ))}
        </dl>
    )
}

Figures.propTypes = {
    items: PropTypes.arrayOf(PropTypes.shape({
        label: PropTypes.string.isRequired,
        value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
        unit: PropTypes.string,
    })).isRequired,
    loading: PropTypes.bool,
}
