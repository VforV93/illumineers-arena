import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Find a Way\ Whenever this character quests, move up to 1 damage from chosen character of yours to chosen opposing character.
// flavor_text: “Everybody makes mistakes. What's important is that we recognize them.”

export default class AlmaMadrigalHeartOfTheFamily extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '45_WIL',
            internalName: 'alma madrigal_heart of the family',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Find a Way] Whenever this character quests, move up to 1 damage from chosen character of yours to chosen opposing character.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.moveDamage({
                amountToDistribute: 1,
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                canChooseNoTargets: true,
                maxTargets: 1,
            }),
        });
    }
}
