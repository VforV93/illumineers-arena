import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class HadesLordOfTheDead extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '36_AZS',
            internalName: 'hades_lord of the dead',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SOUL COLLECTOR] During an opponent\'s turn, whenever one of your other characters is banished, gain 2 lore.',
            when: {
                onCardBanished: (event, context) =>
                    event.card.isCharacter() &&
                    event.card.owner === context.source.owner &&
                    event.card !== context.source &&
                    context.game.actionPhaseActivePlayer === context.source.owner.opponent,
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
        });
    }
}
