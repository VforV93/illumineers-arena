import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

export default class CircleOfLife extends SongCard {
    protected override getImplementationId () {
        return {
            id: '26_FAB',
            internalName: 'circle of life',
        };
    }

    public override setupCardAbilities (registrar) {
        registrar.setActionAbility({
            title: 'Play a character from your discard for free.',
            targetResolver: {
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                    playAsType: CardType.Character,
                    adjustCost: {
                        costAdjustType: CostAdjustType.Free
                    }
                })
            }
        });
    }
}

