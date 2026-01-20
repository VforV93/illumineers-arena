import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DavidXanatosCharismaticLeader extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '116_WHI',
            internalName: 'david xanatos_charismatic leader',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LEARN FROM EVERYTHING] During your turn, whenever one of your characters is banished, draw a card.',
            when: {
                onCardBanished: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer && event.card.owner === context.player
            },
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[WHAT ARE YOU WAITING FOR?] Whenever this character quests, chosen character gains Rush this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Rush })
                })
            }
        });
    }
}