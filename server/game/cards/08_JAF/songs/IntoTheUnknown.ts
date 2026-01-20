import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType } from '../../../core/Constants';

export default class IntoTheUnknown extends SongCard {
    protected override getImplementationId () {
        return {
            id: '81_JAF',
            internalName: 'into the unknown',
        };
    }

    public override setupCardAbilities (registrar) {
        registrar.setActionAbility({
            title: 'Put chosen exerted character into their player\'s inkwell facedown and exerted.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                cardCondition: (card) => card.isCharacter() && card.exerted,
                immediateEffect: AbilityHelper.immediateEffects.inkCard()
            }
        });
    }
}