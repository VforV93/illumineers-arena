import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LOVING HEART When you play this character, if you have a character named Elsa in play, choose an opposing character. The chosen character doesn't ready at the start of their next turn.
// flavor_text: Two sisters, one mind.

export default class AnnaHeirToArendelle extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '35_TFC',
            internalName: 'anna_heir to arendelle',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[LOVING HEART] When you play this character, if you have a character named Elsa in play, choose an opposing character. The chosen character doesn\'t ready at the start of their next turn.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.player.hasCardInPlayWithTitle('Elsa', CardType.Character),
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn((context) => ({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.cardCannot({
                            cannot: AbilityRestriction.DoesNotReadyDuringRegroup,
                        }),
                    })),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            }),
        });
    }
}
