import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class SidPhillipsToySurgeon extends CharacterCard {
    protected override getImplementationId () {
        return { id: '126_WIL', internalName: 'sid phillips_toy surgeon' };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Playtime\'s Over] When you play this character, you may banish another chosen character of yours. If you do, each opponent chooses and banishes one of their characters.',
            targetResolver: {
                canChooseNoCards: true, controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character, zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
            ifYouDo: {
                title: 'Each opponent chooses and banishes one of their characters.',
                immediateEffect: AbilityHelper.immediateEffects.selectCard({
                    controller: RelativePlayer.Opponent, cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character, choosingPlayer: RelativePlayer.Opponent,
                    immediateEffect: AbilityHelper.immediateEffects.defeat(),
                }),
            },
        });
        registrar.addTriggeredAbility({
            title: '[Double Prizes!] During your turn, whenever a Toy character is banished, gain 2 <LORE>.',
            when: { onCardBanished: (event, context) => context.source.owner === context.game.actionPhaseActivePlayer && event.card.isCharacter() && event.card.hasSomeSubtype(Subtype.Toy) },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
        });
    }
}
