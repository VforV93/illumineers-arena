import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class CruellaDeVilStyleIcon extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '143_FAB',
            internalName: 'cruella de vil_style icon',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[OUT OF SEASON] Once during your turn, whenever a character with cost 2 or less is banished, put the top card of your deck into your inkwell facedown and exerted.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.card.isCharacter() &&
                    event.card.hasCost() &&
                    event.card.cost <= 2
            },
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({
                target: context.player.getTopCardOfDeck()
            }))
        });

        registrar.addConstantAbility({
            title: '[INSULTING REMARK] During your turn, each opposing character with cost 2 or less gets -1 <STRENGTH>.',
            condition: (context) => context.source.owner === context.game.actionPhaseActivePlayer,
            targetController: RelativePlayer.Opponent,
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.hasCost() &&
                card.cost <= 2,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: -1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
