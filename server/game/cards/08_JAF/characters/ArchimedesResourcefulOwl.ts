import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: YOU DON'T NEED THAT When you play this character, you may banish chosen item. NOW, THAT'S NOT BAD During your turn, whenever an item is banished, you may draw a card, then choose and discard a card.
export default class ArchimedesResourcefulOwl extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '113_JAF',
            internalName: 'archimedes_resourceful owl',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[YOU DON\'T NEED THAT] When you play this character, you may banish chosen item.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Item,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
        registrar.addTriggeredAbility({
            title: '[NOW, THAT\'S NOT BAD] During your turn, whenever an item is banished, you may draw a card, then choose and discard a card.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.card.isItem(),
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw({ amount: 1 }),
                AbilityHelper.immediateEffects.discardCardsFromOwnHand((ctx) => ({
                    target: ctx.player,
                    amount: 1,
                })),
            ]),
        });
    }
}
