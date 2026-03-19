import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class SimbaPrideProtector extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '20_AZS',
            internalName: 'simba_pride protector',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[UNDERSTAND THE BALANCE] At the end of your turn, if this character is exerted, you may ready your other characters.',
            optional: true,
            when: {
                onRoundEnded: (event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner &&
                    context.source.exerted,
            },
            immediateEffect: AbilityHelper.immediateEffects.ready((context) => ({
                target: context.player.getPlayCharacters({
                    condition: (card) => card !== context.source,
                }),
            })),
        });
    }
}
