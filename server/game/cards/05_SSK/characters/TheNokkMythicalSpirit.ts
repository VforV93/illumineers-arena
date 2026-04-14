// rules_text: TURNING TIDES When you play this character, you may move up to 2 damage counters from chosen character to chosen opposing character.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TheNokkMythicalSpirit extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '36_SSK',
            internalName: 'the nokk_mythical spirit',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[TURNING TIDES] When you play this character, you may move up to 2 damage counters from chosen character to chosen opposing character.',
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
