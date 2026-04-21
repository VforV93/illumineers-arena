import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Coordinated Efforts\ At the end of your turn, if you have 3 or more exerted characters in play, deal 1 damage to chosen opposing character, gain 1 lore, and draw a card.

export default class ElinorRenownedDiplomat extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '86_WIL',
            internalName: 'elinor_renowned diplomat',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Coordinated Efforts] At the end of your turn, if you have 3 or more exerted characters in play, deal 1 damage to chosen opposing character, gain 1 lore, and draw a card.',
            when: {
                onRoundEnded: (_event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner &&
                    context.player.getPlayCharacters({ condition: (card) => card.isCharacter() && card.exerted }).length >= 3,
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                AbilityHelper.immediateEffects.draw({ amount: 1 }),
            ]),
            then: {
                title: 'Deal 1 damage to chosen opposing character.',
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: RelativePlayer.Opponent,
                    immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
                }
            }
        });
    }
}
