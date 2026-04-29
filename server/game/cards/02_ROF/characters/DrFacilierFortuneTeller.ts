import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.) YOU'RE IN MY WORLD Whenever this character quests, chosen opposing character can't quest during their next turn.

export default class DrFacilierFortuneTeller extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '79_ROF',
            internalName: 'dr. facilier_fortune teller',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[YOU\'RE IN MY WORLD] Whenever this character quests, chosen opposing character can\'t quest during their next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    target: context.target,
                    targetPlayer: context.source.controller,
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                })),
            },
        });
    }
}
