import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: STANDING TALL When you play this character, chosen opposing character can't ready at the start of their next turn.
export default class BrunoMadrigalSingleMinded extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '51_JAF',
            internalName: 'bruno madrigal_single-minded',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[STANDING TALL] When you play this character, chosen opposing character can\'t ready at the start of their next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn({ effect: AbilityHelper.ongoingEffects.cardCannot({
                    cannot: AbilityRestriction.DoesNotReadyDuringRegroup
                }) })
            },
        });
    }
}

