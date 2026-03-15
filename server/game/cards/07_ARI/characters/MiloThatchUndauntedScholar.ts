import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I'M YOUR GUY Whenever you play an action, you may give chosen character +2 this turn.
// flavor_text: Okay, we rotated the globe to move the mural into position. We have the coordinates. Let's go!

export default class MiloThatchUndauntedScholar extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '145_ARI',
            internalName: 'milo thatch_undaunted scholar',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[I\'M YOUR GUY] Whenever you play an action, you may give chosen character +2 <STRENGTH> this turn.',
            optional: true,
            when: {
                [EventName.OnCardPlayed]: (event, context) =>
                    event.card.controller === context.player &&
                    event.card.isAction()
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: 2,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0
                    })
                })
            }
        });
    }
}
