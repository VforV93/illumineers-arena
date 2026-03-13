import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, InkColor, KeywordName } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GoofyEmeraldChampion extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '91_WHI',
            internalName: 'goofy_emerald champion',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[EVEN THE SCORE] Whenever one of your other Emerald characters is challenged and banished, banish the challenging character.',
            when: {
                [EventName.OnCardBanished]: (event, context) => {
                    if (!event.isDefeatedByAttacker || event.card === context.source || !event.card.isCharacter()) {
                        return false;
                    }

                    return event.card.controller === context.source.controller &&
                      event.card.inkColors.includes(InkColor.Emerald) &&
                      !!DefeatCardSystem.defeatSourceCard(event);
                },
            },
            immediateEffect: AbilityHelper.immediateEffects.defeat((context) => ({
                target: DefeatCardSystem.defeatSourceCard(context.event),
            })),
        });

        registrar.addConstantAbility({
            title: '[PROVIDE COVER] Your other Emerald characters gain Ward.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card !== context.source &&
                card.controller === context.source.controller &&
                card.inkColors.includes(InkColor.Emerald),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Ward }),
        });
    }
}
