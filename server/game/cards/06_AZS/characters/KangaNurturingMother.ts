import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class KangaNurturingMother extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '21_AZS',
            internalName: 'kanga_nurturing mother',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[SAFE AND SOUND] Whenever this character quests, another chosen character of yours can\'t be challenged until the start of your next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    target: context.target,
                    targetPlayer: context.source.owner,
                    effect: AbilityHelper.ongoingEffects.cardCannot({
                        cannot: AbilityRestriction.BeAttacked,
                    }),
                })),
            },
        });
    }
}
