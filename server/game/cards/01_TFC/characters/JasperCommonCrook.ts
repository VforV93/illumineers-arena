import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: PUPPYNAPPING Whenever this character quests, chosen opposing character can't quest during their next turn.
// flavor_text: Now, look here, Horace, I warned you about thinkin'.

export default class JasperCommonCrook extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '81_TFC',
            internalName: 'jasper_common crook',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[PUPPYNAPPING] Whenever this character quests, chosen opposing character can\'t quest during their next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.cardCannot({
                        cannot: AbilityRestriction.Quest,
                    }),
                })),
            },
        });
    }
}
