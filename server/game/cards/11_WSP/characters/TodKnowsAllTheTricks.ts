import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TodKnowsAllTheTricks extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '92_WSP',
            internalName: 'tod_knows all the tricks'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[IMPRESSIVE LEAPS] Twice during your turn, whenever this character is chosen for an action or an item\'s ability, you may ready him.',
            optional: true,
            limit: this.game.abilityLimit.perRound(2),
            when: {
                onCardTarget: (event, context) =>
                    event.playerChoseTarget === true &&
                    event.card === context.source &&
                    event.source.isCard() &&
                    (event.source.isAction() || event.source.isItem()) &&
                    context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.ready()
        });
    }
}
