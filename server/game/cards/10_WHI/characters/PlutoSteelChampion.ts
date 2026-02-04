import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, InkColor, WildcardZoneName } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PlutoSteelChampion extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '191_WHI',
            internalName: 'pluto_steel champion',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[WINNER TAKE ALL] During your turn, whenever one of your other Steel characters banishes another character in a challenge, gain 2 lore.',
            when: {
                onCardBanished: (event, context) => {
                    if (!event.isDefeatedByAttacker || !event.card.isCharacter()) {
                        return false;
                    }
                    if (context.source.owner !== context.game.actionPhaseActivePlayer) {
                        return false;
                    }
                    const defeatSourceCard = DefeatCardSystem.defeatSourceCard(event);
                    if (!defeatSourceCard) {
                        return false;
                    }
                    return defeatSourceCard !== context.source &&
                      defeatSourceCard.owner === context.source.owner &&
                      defeatSourceCard.inkColors.includes(InkColor.Steel);
                }
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other })
        });

        registrar.addTriggeredAbility({
            title: '[MAKE ROOM] Whenever you play another Steel character, you may banish chosen item.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.inkColors.includes(InkColor.Steel)
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
