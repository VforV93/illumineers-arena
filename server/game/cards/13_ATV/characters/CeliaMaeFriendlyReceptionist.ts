import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Please Hold\ When you play this character, you may pay 1 {I} to ready chosen character of yours. They can't quest or challenge for the rest of this turn.
// flavor_text: "You'll have to speak up. I can't hear you over my hair."

export default class CeliaMaeFriendlyReceptionist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '6_ATV',
            internalName: 'celia mae_friendly receptionist',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Please Hold] When you play this character, you may pay 1 <INK_COST> to ready chosen character of yours. They can\'t quest or challenge for the rest of this turn.',
            optional: true,
            cost: AbilityHelper.costs.abilityActivationResourceCost(1),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                    AbilityHelper.immediateEffects.ready({ target: context.target }),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                    }),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack }),
                    }),
                ]),
            },
        });
    }
}
