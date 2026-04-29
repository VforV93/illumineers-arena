import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: \Shoulder the Burden\ Whenever this character quests, you may move up to 3 damage from chosen character to this character.
// flavor_text: "Who needs a break? I'm fine! I got this!"

export default class LuisaMadrigalNoPressure extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '151_WIL',
            internalName: 'luisa madrigal_no pressure',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Shoulder the Burden] Whenever this character quests, you may move up to 3 damage from chosen character to this character.',
            immediateEffect: AbilityHelper.immediateEffects.moveDamage((context) => ({
                amountToDistribute: 3,
                maxTargets: 1,
                canDistributeLess: true,
                canChooseNoTargets: true,
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                cardCondition: (card) => card !== context.source,
                destinationTarget: context.source,
            })),
        });
    }
}
