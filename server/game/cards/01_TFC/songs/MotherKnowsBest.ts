import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, ZoneName } from '../../../core/Constants';

export default class MotherKnowsBest extends SongCard {
    protected override getImplementationId () {
        return {
            id: '95_TFC',
            internalName: 'mother knows best',
        };
    }

    public override setupCardAbilities (registrar) {
        registrar.setActionAbility({
            title: 'Return chosen character to their player\'s hand.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
