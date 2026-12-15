/**
 * The sub log typed on a pallet page is remembered per pallet, so it survives a page
 * refresh but never carries over to another pallet (or another tab's pallet).
 *
 * The selected log is not stored: like before, a pallet opens on its latest log.
 */
const subLogKey = (palletId) => `woodmaster.pallet.${palletId}.subLog`

export const loadSubLog = (palletId) => localStorage.getItem(subLogKey(palletId)) ?? ''

export const saveSubLog = (palletId, subLog) => localStorage.setItem(subLogKey(palletId), subLog)

/**
 * Values the app used to share between all pallets and tabs. Leaving them around would
 * do no harm, but removing them makes sure no old code path can read them again.
 */
export const removeSharedSelection = () => {
    for (const key of ['palletLogId', 'palletLogNumber', 'subLog', 'totalSquareMeter']) {
        localStorage.removeItem(key)
    }
}
