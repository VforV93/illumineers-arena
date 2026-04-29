import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WE HAVE TO COME TOGETHER When you play this character, ready chosen character of yours at a location. They can't quest for the rest of this turn.
// flavor_text: There are too many of them for me. But not for us.

export default class RayaGuardianOfTheDragonGem extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '122_URS',
            internalName: 'raya_guardian of the dragon gem',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[WE HAVE TO COME TOGETHER] When you play this character, ready chosen character of yours at a location. They can\'t quest for the rest of this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) =>
                    card.isCharacter() &&
                    card.controller === context.source.controller &&
                    card.isInAnyLocation(),
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.ready((context) => ({ target: context.target })),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                    })),
                ]),
            },
        });
    }
}
