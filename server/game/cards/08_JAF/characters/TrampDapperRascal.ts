import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TrampDapperRascal extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '22_JAF',
            internalName: 'tramp_dapper rascal',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[PLAY IT COOL] During an opponent\'s turn, whenever one of your characters is banished, you may draw a card.',
            when: {
                onCardBanished: (event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner.opponent &&
                    event.card.isCharacter() &&
                    event.card.owner === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.optional((context) => ({
                title: 'Draw a card',
                playerChoosingOptional: RelativePlayer.Self,
                target: context.source.owner,
                innerSystem: AbilityHelper.immediateEffects.draw({ amount: 1 })
            }))
        });
    }
}
