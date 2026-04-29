import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WAR INJURY This character can't challenge. HEAD OF THE HOUSEHOLD — Ready chosen character named Mulan. She can't quest for the rest of this turn.
// flavor_text: I am ready to serve the Emperor.

export default class FaZhouMulanSFather extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '105_URS',
            internalName: 'fa zhou_mulan\'s father',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[WAR INJURY] This character can\'t challenge.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack }),
        });

        registrar.addActionAbility({
            title: '[HEAD OF THE HOUSEHOLD] — Ready chosen character named Mulan. She can\'t quest for the rest of this turn.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) =>
                    card.controller === context.source.controller &&
                    card.hasName('Mulan'),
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
