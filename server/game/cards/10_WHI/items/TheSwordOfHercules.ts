import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, GainLoreType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: MIGHTY HIT When you play this item, banish chosen opposing Deity character. HAND-TO-HAND During your turn, whenever one of your characters banishes another character in a challenge, gain 1 lore.

export default class TheSwordOfHercules extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '200_WHI',
            internalName: 'the sword of hercules',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[MIGHTY HIT] When you play this item, banish chosen opposing Deity character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Opponent,
                cardCondition: (card) => card.hasSomeSubtype(Subtype.Deity),
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });

        registrar.addTriggeredAbility({
            title: '[HAND-TO-HAND] During your turn, whenever one of your characters banishes another character in a challenge, gain 1 lore.',
            when: {
                onCardBanished: (event, context) => {
                    if (!event.isDefeatedByAttacker || !event.card.isCharacter()) {
                        return false;
                    }
                    if (context.source.owner !== context.game.actionPhaseActivePlayer) {
                        return false;
                    }
                    const defeatSourceCard = DefeatCardSystem.defeatSourceCard(event);
                    return (
                        defeatSourceCard?.owner === context.source.owner &&
                        event.defeatSource?.attack?.targets?.some((t) => t.isCharacter())
                    );
                }
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 1,
                type: GainLoreType.Other
            })
        });
    }
}
