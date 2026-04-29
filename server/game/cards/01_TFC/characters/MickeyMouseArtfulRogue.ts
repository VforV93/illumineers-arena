import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named Mickey Mouse.) MISDIRECTION Whenever you play an action, chosen opposing character can't quest during their next turn.
// flavor_text: Quiet as a... well, you know.

export default class MickeyMouseArtfulRogue extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '88_TFC',
            internalName: 'mickey mouse_artful rogue',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[MISDIRECTION] Whenever you play an action, chosen opposing character can\'t quest during their next turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card !== context.source &&
                    event.card.isAction() &&
                    event.card.controller === context.source.controller,
            },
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
