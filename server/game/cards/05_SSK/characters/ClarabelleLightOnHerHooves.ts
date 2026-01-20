import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ClarabelleLightOnHerHooves extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '84_SSK',
            internalName: 'clarabelle_light on her hooves'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[KEEP IN STEP] At the end of your turn, if chosen opponent has more cards in their hand than you, you may draw cards until you have the same number.',
            when: {
                onRoundEnded: (event, context) => {
                    return context.game.actionPhaseActivePlayer === context.source.owner;
                }
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.opponent.hand.length > context.player.hand.length,
                onTrue: AbilityHelper.immediateEffects.draw((context) => ({
                    amount: Math.max(0, context.player.opponent.hand.length - context.player.hand.length)
                })),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}
