import { ItemCard } from '../../../core/card/ItemCard';


// rules_text: \Step Forward\ {E}, 1 {I} — The next character you play this turn enters play exerted and gains <Bodyguard> until the start of your next turn. (An opposing character who challenges one of your characters must choose one with Bodyguard if able.)

export default class PowhatanSStaff extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '36_ATV',
            internalName: 'powhatan\'s staff',
        };
    }
}
