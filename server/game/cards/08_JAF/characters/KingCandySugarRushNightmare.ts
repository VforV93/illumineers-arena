import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class KingCandySugarRushNightmare extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '23_JAF',
            internalName: 'king candy_sugar rush nightmare',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[A NEW ROSTER] When this character is banished, you may return another Racer character card from your discard to your hand.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 1,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardCondition: (card, context) => card.isCharacter() && card.hasSomeSubtype(Subtype.Racer) && card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
