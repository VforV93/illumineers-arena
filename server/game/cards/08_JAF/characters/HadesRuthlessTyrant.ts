import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class HadesRuthlessTyrant extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '48_JAF',
            internalName: 'hades_ruthless tyrant',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[SHORT ON PATIENCE]',
            text: 'When you play this character and whenever he quests, you may deal 2 damage to another chosen character of yours to draw 2 cards.'
        });

        registrar.addWhenPlayedAbility({
            title: '[SHORT ON PATIENCE] When you play this character, you may deal 2 damage to another chosen character of yours to draw 2 cards.',
            hideFromPanel: true,
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card, context) => card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 })
            },
            ifYouDo: {
                title: 'Draw 2 cards',
                immediateEffect: AbilityHelper.immediateEffects.draw((context) => ({ target: context.player, amount: 2 }))
            }
        });

        registrar.addTriggeredAbility({
            title: '[SHORT ON PATIENCE] Whenever he quests, you may deal 2 damage to another chosen character of yours to draw 2 cards.',
            hideFromPanel: true,
            when: {
                onQuest: (event, context) => event.card === context.source
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card, context) => card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 })
            },
            ifYouDo: {
                title: 'Draw 2 cards',
                immediateEffect: AbilityHelper.immediateEffects.draw((context) => ({ target: context.player, amount: 2 }))
            }
        });
    }
}
