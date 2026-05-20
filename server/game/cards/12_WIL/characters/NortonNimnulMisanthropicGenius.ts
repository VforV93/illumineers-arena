import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Devitalizer Ray\ Once during your turn, whenever you play an item, chosen opposing character gets -2 {S} this turn.
// flavor_text: "Another successful test! This brilliant devitalizer ray technology will be my finest invention yet!"

export default class NortonNimnulMisanthropicGenius extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '146_WIL',
            internalName: 'norton nimnul_misanthropic genius',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Devitalizer Ray] Once during your turn, whenever you play an item, chosen opposing character gets -2 <STRENGTH> this turn.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isItem() &&
                    event.player === context.source.owner &&
                    context.source.owner === context.game.actionPhaseActivePlayer,
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                }),
            },
        });
    }
}
