import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class CamiloMadrigalPrankster extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '40_URS',
            internalName: 'camilo madrigal_prankster',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[MANY FORMS] At the start of your turn, you may choose one:<ul><li>This character gets +1 <LORE> this turn.</li><li>This character gains Challenger +2 this turn.</li></ul>',
            optional: true,
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: (context) => ({
                    ['This character gets +1 <LORE> this turn']: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: context.source,
                        effect: AbilityHelper.ongoingEffects.modifyStats({
                            strength: 0,
                            willpower: 0,
                            lore: 1,
                            moveCost: 0,
                            singerValue: 0
                        })
                    }),
                    ['This character gains Challenger +2 this turn']: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: context.source,
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 })
                    })
                })
            })
        });
    }
}
