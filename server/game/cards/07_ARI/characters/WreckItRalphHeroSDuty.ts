import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: OUTFLANK During your turn, whenever one of your other characters is banished, this character gets +1 this turn.
// flavor_text: I got that medal in the bag.

export default class WreckItRalphHeroSDuty extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '27_ARI',
            internalName: 'wreck-it ralph_hero\'s duty',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[OUTFLANK] During your turn, whenever one of your other characters is banished, this character gets +1 <LORE> this turn.',
            when: {
                onCardBanished: (event, context) =>
                    context.game.actionPhaseActivePlayer === context.player &&
                    event.card.owner === context.player &&
                    event.card !== context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 0,
                    willpower: 0,
                    lore: 1,
                    moveCost: 0,
                    singerValue: 0
                })
            }))
        });
    }
}
