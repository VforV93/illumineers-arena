import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: MIDNIGHT REVEL When you play this character, each opponent chooses and exerts one of their ready characters. They can't ready at the start of their next turn.

export default class ChernabogCreatureOfTheNight extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '50_ARI',
            internalName: 'chernabog_creature of the night',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[MIDNIGHT REVEL] When you play this character, each opponent chooses and exerts one of their ready characters. They can\'t ready at the start of their next turn.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                controller: RelativePlayer.Opponent,
                choosingPlayer: RelativePlayer.Opponent,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && !card.exerted,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.exert(),
                    AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn({
                        effect: AbilityHelper.ongoingEffects.cardCannot({
                            cannot: AbilityRestriction.DoesNotReadyDuringRegroup
                        })
                    })
                ])
            })
        });
    }
}
