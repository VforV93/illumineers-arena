import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \We Are One\ This character gets +1 {S} for each other Toy character you have in play.
// \He Has Been Chosen\ During your turn, when this character is banished, return another character card named Alien from your discard to your hand.

export default class AlienTrueBeliever extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '83_WIL',
            internalName: 'alien_true believer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[We Are One] This character gets +1 <STRENGTH> for each other Toy character you have in play.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((_card, context) => {
                const toyCount = context.player.getPlayCharacters({
                    condition: (c) => c !== context.source && c.hasSomeSubtype(Subtype.Toy),
                }).length;
                return { strength: toyCount, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 };
            }),
        });

        registrar.addTriggeredAbility({
            title: '[He Has Been Chosen] During your turn, when this character is banished, return another character card named Alien from your discard to your hand.',
            when: {
                onCardBanished: (event, context) =>
                    event.card === context.source &&
                    context.game.actionPhaseActivePlayer === context.source.owner,
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardCondition: (card, context) => card.hasName('Alien') && card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
