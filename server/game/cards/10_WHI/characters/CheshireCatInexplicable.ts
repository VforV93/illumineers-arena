import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class CheshireCatInexplicable extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '60_WHI',
            internalName: 'cheshire cat_inexplicable',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[IT\'S LOADS OF FUN] Whenever you put a card under this character, you may move up to 2 damage counters from chosen character to chosen opposing character.',
            when: {
                onPutCardUnder: (event, context) => event.card === context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.moveDamage({
                amountToDistribute: 2,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                canChooseNoTargets: true,
                maxTargets: 1,
            }),
        });
    }
}
