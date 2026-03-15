import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Support (Whenever this character quests, you may add their to another chosen character's this turn.) WINTER AMBUSH When you play this character, chosen opposing character can't ready at the start of their next turn.

export default class AnnaIceBreaker extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '72_ARI',
            internalName: 'anna_ice breaker',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[WINTER AMBUSH] When you play this character, chosen opposing character can\'t ready at the start of their next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.cardCannot({
                        cannot: AbilityRestriction.DoesNotReadyDuringRegroup
                    })
                }))
            }
        });
    }
}
