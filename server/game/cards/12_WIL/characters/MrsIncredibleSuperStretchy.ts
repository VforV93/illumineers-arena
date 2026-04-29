import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Flexible Thinking\ At the start of your turn, you may choose one:
// • This character gains <Evasive> until the start of your next turn.
// • This character gets +1 {L} this turn.

export default class MrsIncredibleSuperStretchy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '49_WIL',
            internalName: 'mrs. incredible_super stretchy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Flexible Thinking] At the start of your turn, you may choose one:<ul><li>This character gains <Evasive> until the start of your next turn.</li><li>This character gets +1 <LORE> this turn.</li></ul>',
            optional: true,
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: (context) => ({
                    'This character gains Evasive until the start of your next turn.': AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                        target: context.source,
                        targetPlayer: context.player,
                        effect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
                    }),
                    'This character gets +1 <LORE> this turn.': AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: context.source,
                        effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 }),
                    }),
                }),
            }),
        });
    }
}
